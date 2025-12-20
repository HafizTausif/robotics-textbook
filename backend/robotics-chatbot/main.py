import os
from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv
from qdrant_client import QdrantClient
import google.generativeai as genai
from fastapi.middleware.cors import CORSMiddleware

# 1. Load Secrets
load_dotenv()
qdrant_url = os.getenv("QDRANT_URL")
qdrant_key = os.getenv("QDRANT_KEY")
gemini_key = os.getenv("GEMINI_API_KEY")

# 2. Configure AI & Database
genai.configure(api_key=gemini_key)
client = QdrantClient(url=qdrant_url, api_key=qdrant_key)
# Use the specific version number
model = genai.GenerativeModel('gemini-2.5-flash')
COLLECTION_NAME = "robotics_textbook"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    user_query = request.question
    print(f"📩 Received: {user_query}")

    # A. Search Memory (Using the NEW Model)
    # We match the model used in ingest.py
    query_vector_result = genai.embed_content(
        model="models/text-embedding-004",  # <--- UPDATED MODEL
        content=user_query,
        task_type="retrieval_query"
    )
    query_vector = query_vector_result['embedding']

    # B. Query Database (Using the NEW Method)
    # Replaced 'search' with 'query_points'
    search_result = client.query_points(
        collection_name=COLLECTION_NAME,
        query=query_vector,
        limit=3
    ).points

    # C. Construct Context
    context_text = ""
    for hit in search_result:
        context_text += hit.payload['text'] + "\n\n"

    # D. Ask Gemini
    prompt = f"""
    You are a helpful teaching assistant for a Robotics Course.
    Use the following Book Excerpts to answer the user's question.
    If the answer is not in the excerpts, say "I can't find that in the textbook."

    BOOK EXCERPTS:
    {context_text}

    USER QUESTION:
    {user_query}
    """

    response = model.generate_content(prompt)
    
    return {"answer": response.text}

if __name__ == "__main__":
    import uvicorn
    print("🤖 Bot is starting...")
    uvicorn.run(app, host="0.0.0.0", port=8000)