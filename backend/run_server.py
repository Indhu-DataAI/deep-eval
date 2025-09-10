#!/usr/bin/env python3
"""
Startup script for RAG Evaluator Backend
Run this to start the FastAPI server on port 8000
"""

import uvicorn
from main import app

if __name__ == "__main__":
    print("Starting RAG Evaluator Backend...")
    print("API Documentation will be available at: http://localhost:8000/docs")
    print("Health check available at: http://localhost:8000/health")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
