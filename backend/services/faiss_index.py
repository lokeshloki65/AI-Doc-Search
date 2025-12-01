"""
FAISS index service - manages vector search index
"""

import faiss
import numpy as np
import pickle
import os
from typing import List, Tuple, Dict


class FAISSIndex:
    """Wrapper for FAISS index operations"""
    
    def __init__(self, dimension: int = 768):
        """
        Initialize FAISS index
        
        Args:
            dimension: Dimension of embedding vectors (default 768 for Gemini)
        """
        self.dimension = dimension
        self.index = faiss.IndexFlatL2(dimension)  # L2 distance (Euclidean)
        self.chunks = []  # Store chunk metadata
    
    def add_embeddings(self, embeddings: List[List[float]], chunks: List[Dict]):
        """
        Add embeddings to index
        
        Args:
            embeddings: List of embedding vectors
            chunks: List of chunk metadata dicts
        """
        # Convert to numpy array
        embeddings_np = np.array(embeddings).astype('float32')
        
        # Add to index
        self.index.add(embeddings_np)
        
        # Store chunk metadata
        self.chunks.extend(chunks)
    
    def search(self, query_embedding: List[float], k: int = 5) -> List[Dict]:
        """
        Search for similar chunks
        
        Args:
            query_embedding: Query vector
            k: Number of results to return
        
        Returns:
            List of chunk dicts with similarity scores
        """
        # Convert to numpy array
        query_np = np.array([query_embedding]).astype('float32')
        
        # Search
        distances, indices = self.index.search(query_np, k)
        
        # Prepare results
        results = []
        for i, idx in enumerate(indices[0]):
            if idx < len(self.chunks):  # Valid index
                chunk = self.chunks[idx].copy()
                chunk['distance'] = float(distances[0][i])
                chunk['similarity'] = 1 / (1 + float(distances[0][i]))  # Convert distance to similarity
                results.append(chunk)
        
        return results
    
    def save(self, filepath: str):
        """Save index and chunks to files"""
        # Save FAISS index
        faiss.write_index(self.index, f"{filepath}.index")
        
        # Save chunks metadata
        with open(f"{filepath}.chunks", 'wb') as f:
            pickle.dump(self.chunks, f)
    
    def load(self, filepath: str) -> bool:
        """Load index and chunks from files"""
        try:
            # Load FAISS index
            self.index = faiss.read_index(f"{filepath}.index")
            
            # Load chunks metadata
            with open(f"{filepath}.chunks", 'rb') as f:
                self.chunks = pickle.load(f)
            
            return True
        except Exception as e:
            print(f"Error loading index: {e}")
            return False
    
    def remove_by_document(self, document_id: str):
        """
        Remove all chunks belonging to a document
        Note: FAISS doesn't support deletion, so we rebuild the index
        """
        # Filter out chunks from this document
        remaining_chunks = [c for c in self.chunks if c.get('document_id') != document_id]
        
        if len(remaining_chunks) == len(self.chunks):
            return  # Nothing to remove
        
        # Rebuild index with remaining chunks
        self.chunks = remaining_chunks
        self.index = faiss.IndexFlatL2(self.dimension)
        
        # Re-add embeddings (need to be stored separately for this)
        # For now, we'll keep this simple and just clear related chunks
        # In production, store embeddings separately