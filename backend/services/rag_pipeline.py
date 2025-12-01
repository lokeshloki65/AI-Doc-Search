"""
RAG (Retrieval-Augmented Generation) pipeline
Combines search results with Gemini for question answering
"""

import google.generativeai as genai
import os
from typing import List, Dict

# Configure Gemini
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))


def generate_answer(question: str, context_chunks: List[Dict]) -> str:
    """
    Generate answer using Gemini with retrieved context
    
    Args:
        question: User's question
        context_chunks: List of relevant chunks from FAISS search
    
    Returns:
        Generated answer string
    """
    # Build context from chunks
    context = "\n\n".join([
        f"[Document: {chunk.get('document_name', 'Unknown')}, Page: {chunk.get('page_number', '?')}]\n{chunk['text']}"
        for chunk in context_chunks
    ])
    
    # Create prompt
    prompt = f"""You are a helpful AI assistant that answers questions based on provided document excerpts.

Context from documents:
{context}

Question: {question}

Instructions:
- Answer the question based ONLY on the information provided in the context above
- If the context doesn't contain relevant information, say "I don't have enough information to answer this question"
- Be concise and accurate
- Cite which document and page the information comes from

Answer:"""
    
    try:
        # Use Gemini to generate answer
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content(prompt)
        
        return response.text
    
    except Exception as e:
        print(f"Error generating answer: {e}")
        return "Sorry, I encountered an error while generating the answer."


def summarize_document(chunks: List[Dict]) -> str:
    """
    Generate a summary of document chunks
    """
    # Combine all chunk texts
    full_text = "\n\n".join([chunk['text'] for chunk in chunks])
    
    # Limit text length (Gemini has token limits)
    if len(full_text) > 30000:
        full_text = full_text[:30000] + "..."
    
    prompt = f"""Please provide a concise summary of the following document:

{full_text}

Summary (2-3 paragraphs):"""
    
    try:
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content(prompt)
        return response.text
    
    except Exception as e:
        print(f"Error generating summary: {e}")
        return "Error generating summary."


def extract_key_points(chunks: List[Dict]) -> List[str]:
    """
    Extract key points from document chunks
    """
    full_text = "\n\n".join([chunk['text'] for chunk in chunks])
    
    if len(full_text) > 30000:
        full_text = full_text[:30000] + "..."
    
    prompt = f"""Extract the main key points from the following document as a bullet list:

{full_text}

Key Points (list 5-10 important points):"""
    
    try:
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content(prompt)
        
        # Parse bullet points
        text = response.text
        points = [line.strip() for line in text.split('\n') if line.strip() and (line.strip().startswith('-') or line.strip().startswith('•') or line.strip().startswith('*'))]
        
        # If no bullet points found, split by newlines
        if not points:
            points = [line.strip() for line in text.split('\n') if line.strip()]
        
        return points[:10]  # Return max 10 points
    
    except Exception as e:
        print(f"Error extracting key points: {e}")
        return ["Error extracting key points."]