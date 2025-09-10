# mini_multiturn_app.py
from dotenv import load_dotenv
load_dotenv()  # Load environment variables

from langchain_openai import ChatOpenAI
from langchain.chains import ConversationChain
from langchain.memory import ConversationBufferMemory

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

def run_mini_multiturn(query: str) -> str:
    """Handle a multi-turn conversation"""
    return multi_turn_agent.predict(input=query)
