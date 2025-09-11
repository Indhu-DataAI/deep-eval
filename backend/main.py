from fastapi import FastAPI, UploadFile, Form, File
from fastapi.middleware.cors import CORSMiddleware
import json
import os
import pandas as pd
from pydantic import BaseModel
from dotenv import load_dotenv
from evaluator import evaluate

# Load environment variables from .env file (optional for production)
load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "RAG Evaluation API is running"}

@app.get("/health")
async def health_check():
    # Check if required environment variables are set
    openai_key = os.getenv("OPENAI_API_KEY")
    if not openai_key:
        return {"status": "error", "message": "OPENAI_API_KEY not configured"}
    return {"status": "ok", "message": "API is healthy"}

class EvalRequest(BaseModel):
    agent_type: str
    dataset: list

@app.post("/evaluate")
async def run_evaluation(agent_type: str = Form(...), model_name: str = Form("gpt-4o-mini"), file: UploadFile = File(...)):
    try:
        # Check if OpenAI API key is configured
        if not os.getenv("OPENAI_API_KEY"):
            return {"error": "OPENAI_API_KEY not configured", "status": "error"}
            
        print(f"Received evaluation request - Agent type: {agent_type}, Model: {model_name}, File: {file.filename}")
        
        # Read JSON file
        contents = await file.read()
        dataset = json.loads(contents.decode("utf-8"))
        print(f"Dataset loaded with {len(dataset)} items")

        # Run evaluation
        df = evaluate(agent_type, dataset)
        print("Evaluation completed successfully")

        csv_path = "results.csv"
        df.to_csv(csv_path, index=False)

        metrics = {}
        for col in df.columns:
            if col not in ["input", "ground_truth", "actual_output"]:  # exclude text columns
                metrics[col] = df[col].mean()

        return {
            "status": "success",
            "results": df.to_dict(orient="records"),
            "metrics": metrics, 
            "csv_path": csv_path
        }
    except Exception as e:
        print(f"Error during evaluation: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"error": str(e), "status": "error"}

@app.get("/download")
async def download_results():
    try:
        df = pd.read_csv("results.csv")
        return df.to_dict(orient="records")
    except FileNotFoundError:
        return {"error": "No results available yet"}
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
