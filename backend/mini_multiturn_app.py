# mini_multiturn_app.py
import os
from dotenv import load_dotenv
load_dotenv()  # Load environment variables

from langchain_openai import ChatOpenAI
from langchain.chains import ConversationChain
from langchain.memory import ConversationBufferMemory

def run_mini_multiturn(query: str) -> str:
    """Handle a multi-turn conversation"""
    try:
        # Check if OpenAI API key is available
        if not os.getenv("OPENAI_API_KEY"):
            return "Error: OPENAI_API_KEY not configured"
        
        # --- LLM ---
        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

        # --- Memory to track turns ---
        memory = ConversationBufferMemory(return_messages=True)

        # --- Conversation Agent ---
        multi_turn_agent = ConversationChain(
            llm=llm,
            memory=memory,
            verbose=False
        )
        
        return multi_turn_agent.predict(input=query)
        
    except Exception as e:
        return f"Error in multi-turn processing: {str(e)}"
