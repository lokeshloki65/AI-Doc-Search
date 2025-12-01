"""
PDF processing service - extracts text from PDFs and splits into chunks
"""

import PyPDF2
from typing import List, Dict
import re


def extract_text_from_pdf(pdf_path: str) -> List[Dict[str, any]]:
    """
    Extract text from PDF file
    Returns list of dicts with page_number and text
    """
    pages = []
    
    try:
        with open(pdf_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            
            for page_num in range(len(pdf_reader.pages)):
                page = pdf_reader.pages[page_num]
                text = page.extract_text()
                
                pages.append({
                    'page_number': page_num + 1,
                    'text': text
                })
    
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
        return []
    
    return pages


def split_into_chunks(pages: List[Dict[str, any]], chunk_size: int = 500, overlap: int = 50) -> List[Dict[str, any]]:
    """
    Split pages into smaller chunks for embedding
    
    Args:
        pages: List of page dicts from extract_text_from_pdf
        chunk_size: Number of characters per chunk
        overlap: Number of overlapping characters between chunks
    
    Returns:
        List of chunk dicts with text, page_number, chunk_id
    """
    chunks = []
    chunk_id = 0
    
    for page in pages:
        text = page['text']
        page_num = page['page_number']
        
        # Clean text
        text = re.sub(r'\s+', ' ', text).strip()
        
        # Split into chunks
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunk_text = text[start:end]
            
            # Only add non-empty chunks
            if chunk_text.strip():
                chunks.append({
                    'chunk_id': chunk_id,
                    'page_number': page_num,
                    'text': chunk_text,
                    'start_pos': start,
                    'end_pos': end
                })
                chunk_id += 1
            
            start += (chunk_size - overlap)
    
    return chunks


def process_pdf(pdf_path: str) -> List[Dict[str, any]]:
    """
    Main function to process PDF: extract and chunk
    Returns list of chunks ready for embedding
    """
    pages = extract_text_from_pdf(pdf_path)
    chunks = split_into_chunks(pages)
    return chunks