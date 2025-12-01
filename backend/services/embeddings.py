"""
Embeddings service - creates vector embeddings using Google Gemini
"""

import google.generativeai as genai
import os
from typing import List
import numpy as np

# Configure Gemini
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))


def create_embedding(text: str) -> List[float]:
    """
    Create embedding vector for text using Gemini
    
    Args:
        text: Input text to embed
    
    Returns:
        List of floats representing the embedding vector
    """
    try:
        # Using Gemini's embedding model
        result = genai.embed_content(
            model="models/embedding-001",
            content=text,
            task_type="retrieval_document"
        )
        
        return result['embedding']
    
    except Exception as e:
        print(f"Error creating embedding: {e}")
        # Return zero vector as fallback
        return [0.0] * 768  # Standard embedding dimension


def create_query_embedding(text: str) -> List[float]:
    """
    Create embedding for query/question
    Uses different task_type for better query representation
    """
    try:
        result = genai.embed_content(
            model="models/embedding-001",
            content=text,
            task_type="retrieval_query"
        )
        
        return result['embedding']
    
    except Exception as e:
        print(f"Error creating query embedding: {e}")
        return [0.0] * 768


def create_batch_embeddings(texts: List[str]) -> List[List[float]]:
    """
    Create embeddings for multiple texts
    Processes them one by one (Gemini free tier limitation)
    """
    embeddings = []
    
    for text in texts:
        embedding = create_embedding(text)
        embeddings.append(embedding)
    
    return embeddings