# mini_summarizer.py
import os
from dotenv import load_dotenv
load_dotenv()  # Load environment variables

from langchain_openai import ChatOpenAI
from langchain.chains.summarize import load_summarize_chain
from langchain.docstore.document import Document

# --- Sample Text ---
default_text = """
DeepEval is an open-source evaluation framework for large language models.
It provides metrics like Faithfulness, Answer Relevancy, and Summary Concision.
It is often used to evaluate RAG agents such as QA, Summarization, and Multi-turn.
"""

def run_mini_summarizer(input_text: str = default_text) -> str:
    """Run summarizer on input text"""
    try:
        # Check if OpenAI API key is available
        if not os.getenv("OPENAI_API_KEY"):
            return "Error: OPENAI_API_KEY not configured"
        
        # --- LLM ---
        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

        # --- Summarizer Chain ---
        summarizer_chain = load_summarize_chain(llm, chain_type="stuff")
        
        docs = [Document(page_content=input_text)]
        return summarizer_chain.run(docs)
        
    except Exception as e:
        return f"Error in summarization processing: {str(e)}"
