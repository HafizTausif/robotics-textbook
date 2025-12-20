import os
import glob
from dotenv import load_dotenv
from qdrant_client import QdrantClient
from qdrant_client.http import models
import google.generativeai as genai

# 1. Load Secrets
load_dotenv()
qdrant_url = os.getenv("QDRANT_URL")
qdrant_key = os.getenv("QDRANT_KEY")
gemini_key = os.getenv("GEMINI_API_KEY")

# 2. Configure Gemini & Qdrant
genai.configure(api_key=gemini_key)
client = QdrantClient(url=qdrant_url, api_key=qdrant_key)

COLLECTION_NAME = "robotics_textbook"

# 3. Create the Database Collection (Reset if exists)
print(f"Creating collection: {COLLECTION_NAME}...")
client.recreate_collection(
    collection_name=COLLECTION_NAME,
    vectors_config=models.VectorParams(size=768, distance=models.Distance.COSINE),
)

# 4. Function to get Embeddings (Math representation of text)
def get_embedding(text):
    result = genai.embed_content(
        model="models/text-embedding-004",
        content=text,
        task_type="retrieval_document",
        title="Robotics Chapter"
    )
    return result['embedding']

# 5. Read the Book Files
# Note: This assumes your book folder is on the Desktop next to this folder
# The specific path to your files inside "Extra Files"
docs_path = r"C:\Users\Tausif\Desktop\Extra Files\robotics-textbook\docs\*.md"
files = glob.glob(docs_path)

if not files:
    print("❌ Error: No files found! Make sure your folders are side-by-side on the Desktop.")
    exit()

print(f"Found {len(files)} chapters. Processing...")

points = []
idx = 0

for file_path in files:
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()
        
    # Simple chunking: Split by header '#' (this separates sections)
    chunks = content.split("\n#")
    
    for chunk in chunks:
        if len(chunk.strip()) < 50: continue  # Skip tiny chunks
        
        # Add the '#' back if it was removed
        text_chunk = "#" + chunk if not chunk.startswith("#") else chunk
        
        print(f"  - Embedding chunk {idx} from {os.path.basename(file_path)}...")
        
        # Get vector
        vector = get_embedding(text_chunk)
        
        # Prepare for Qdrant
        points.append(models.PointStruct(
            id=idx,
            vector=vector,
            payload={"text": text_chunk, "source": os.path.basename(file_path)}
        ))
        idx += 1

# 6. Upload to Qdrant
print("Uploading to Qdrant...")
client.upsert(
    collection_name=COLLECTION_NAME,
    points=points
)

print("✅ Success! The chatbot has learned the book.")