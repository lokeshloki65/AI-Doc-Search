"""
Main FastAPI application
Handles all API endpoints for the RAG chatbot
"""

from fastapi import FastAPI, File, UploadFile, HTTPException, Cookie, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
import os
import shutil
from datetime import datetime
import secrets

# Import services
from services.auth_service import register_user, login_user, get_user_by_session, logout_user
from services.pdf_processor import process_pdf
from services.embeddings import create_embedding, create_query_embedding, create_batch_embeddings
from services.faiss_index import FAISSIndex
from services.rag_pipeline import generate_answer, summarize_document, extract_key_points

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="AI Document Search RAG API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create directories
os.makedirs("uploads", exist_ok=True)
os.makedirs("indexes", exist_ok=True)
os.makedirs("exports", exist_ok=True)

# In-memory storage for session data
session_data = {}  # {session_id: {documents: [], faiss_index: FAISSIndex(), stats: {}}}


# ==================== Pydantic Models ====================

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ChatRequest(BaseModel):
    document_ids: List[str]
    question: str


class SummarizeRequest(BaseModel):
    document_id: str


class KeyPointsRequest(BaseModel):
    document_id: str


class ContactRequest(BaseModel):
    name: str
    email: str
    message: str


class ExportChatRequest(BaseModel):
    chat_history: List[dict]


# ==================== Helper Functions ====================

def get_session_data(session_id: str) -> dict:
    """Get or create session data"""
    if session_id not in session_data:
        session_data[session_id] = {
            'documents': [],
            'faiss_index': FAISSIndex(),
            'stats': {
                'questions_asked': 0
            },
            'chat_history': []
        }
    return session_data[session_id]


def get_current_session(session_id: Optional[str]) -> Optional[str]:
    """Validate session and return session_id"""
    if not session_id:
        return None
    
    user = get_user_by_session(session_id)
    if not user:
        return None
    
    return session_id


# ==================== API Endpoints ====================

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "message": "AI Document Search API is running"}


@app.post("/api/register")
async def register(request: RegisterRequest):
    """Register a new user"""
    user = register_user(request.name, request.email, request.password)
    
    if not user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    return {"message": "Registration successful", "user": user}


@app.post("/api/login")
async def login(request: LoginRequest, response: Response):
    """Login user and create session"""
    session_id = login_user(request.email, request.password)
    
    if not session_id:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Set session cookie
    response.set_cookie(
        key="session_id",
        value=session_id,
        httponly=True,
        max_age=86400,  # 24 hours
        samesite="lax"
    )
    
    user = get_user_by_session(session_id)
    
    return {
        "message": "Login successful",
        "session_id": session_id,
        "user": user
    }


@app.post("/api/logout")
async def api_logout(response: Response, session_id: Optional[str] = Cookie(None)):
    """Logout user"""
    if session_id:
        logout_user(session_id)
        response.delete_cookie("session_id")
    
    return {"message": "Logout successful"}


@app.get("/api/me")
async def get_me(session_id: Optional[str] = Cookie(None)):
    """Get current logged-in user"""
    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    user = get_user_by_session(session_id)
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    return user


@app.post("/api/upload-pdf")
async def upload_pdf(
    file: UploadFile = File(...),
    session_id: Optional[str] = Cookie(None)
):
    """Upload and process PDF document"""
    # Validate session
    current_session = get_current_session(session_id)
    if not current_session:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Validate file type
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Generate unique document ID
    doc_id = secrets.token_urlsafe(16)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{current_session}_{timestamp}_{file.filename}"
    file_path = os.path.join("uploads", safe_filename)
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving file: {str(e)}")
    
    # Process PDF
    try:
        chunks = process_pdf(file_path)
        
        if not chunks:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF")
        
        # Add document metadata to chunks
        for chunk in chunks:
            chunk['document_id'] = doc_id
            chunk['document_name'] = file.filename
        
        # Create embeddings
        texts = [chunk['text'] for chunk in chunks]
        embeddings = create_batch_embeddings(texts)
        
        # Add to FAISS index
        sess_data = get_session_data(current_session)
        sess_data['faiss_index'].add_embeddings(embeddings, chunks)
        
        # Store document info
        doc_info = {
            'id': doc_id,
            'filename': file.filename,
            'filepath': file_path,
            'chunks': len(chunks),
            'uploaded_at': datetime.now().isoformat()
        }
        sess_data['documents'].append(doc_info)
        
        # Save index
        index_path = os.path.join("indexes", f"{current_session}")
        sess_data['faiss_index'].save(index_path)
        
        return {
            "message": "PDF processed successfully",
            "document": doc_info
        }
    
    except Exception as e:
        # Clean up file on error
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")


@app.get("/api/documents")
async def get_documents(session_id: Optional[str] = Cookie(None)):
    """Get list of uploaded documents"""
    current_session = get_current_session(session_id)
    if not current_session:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    sess_data = get_session_data(current_session)
    return sess_data['documents']


@app.delete("/api/documents/{document_id}")
async def delete_document(document_id: str, session_id: Optional[str] = Cookie(None)):
    """Delete a document"""
    current_session = get_current_session(session_id)
    if not current_session:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    sess_data = get_session_data(current_session)
    
    