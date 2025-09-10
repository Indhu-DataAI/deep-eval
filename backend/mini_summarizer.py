# mini_summarizer_app.py
from dotenv import load_dotenv
load_dotenv()  # Load environment variables

from langchain_openai import ChatOpenAI
from langchain.chains.summarize import load_summarize_chain
from langchain.docstore.document import Document

# --- Sample Text ---
text = """
DeepEval is an open-source evaluation framework for large language models.
It provides metrics like Faithfulness, Answer Relevancy, and Summary Concision.
It is often used to evaluate RAG agents such as QA, Summarization, and Multi-turn.
"""

# --- LLM ---
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# --- Summarizer Chain ---
summarizer_chain = load_summarize_chain(llm, chain_type="stuff")

def run_mini_summarizer(input_text: str = text) -> str:
    """Run summarizer on input text"""
    docs = [Document(page_content=input_text)]
    return summarizer_chain.run(docs)
