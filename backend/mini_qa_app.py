# mini_qa_app.py
import os
from dotenv import load_dotenv
load_dotenv()  # Load environment variables

from langchain.text_splitter import CharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain.chains import RetrievalQA

# --- Sample Knowledge Base ---
docs = [
    "DeepEval is an open-source evaluation framework for LLMs.",
    "It can evaluate RAG agents like QA, Summarization, and Multi-turn conversations.",
    "Faithfulness, Answer Relevancy, and Summary Concision are common metrics."
]

def run_mini_qa(query: str) -> str:
    try:
        # Check if OpenAI API key is available
        if not os.getenv("OPENAI_API_KEY"):
            return "Error: OPENAI_API_KEY not configured"
        
        # --- Split + Embed ---
        splitter = CharacterTextSplitter(chunk_size=200, chunk_overlap=0)
        documents = splitter.create_documents(docs)

        embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        vectorstore = FAISS.from_documents(documents, embeddings)

        # --- LLM + QA Chain ---
        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
        qa_chain = RetrievalQA.from_chain_type(
            llm=llm,
            retriever=vectorstore.as_retriever(),
            chain_type="stuff"
        )

        # --- Run Query ---
        return qa_chain.run(query)
        
    except Exception as e:
        return f"Error in QA processing: {str(e)}"
