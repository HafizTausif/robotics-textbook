import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

print("🔍 Checking available models...")
for m in genai.list_models():
    # We only want models that can "Chat" (generateContent)
    if 'generateContent' in m.supported_generation_methods:
        print(f"✅ Found: {m.name}")