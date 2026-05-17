import chromadb
import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(name="company_docs")

def get_embedding(text):
    result = genai.embed_content(
        model="models/gemini-embedding-001",
        content=text,
        task_type="retrieval_document"
    )
    return result["embedding"]

def ingest_text(text: str, filename: str, role: str):
    # split into 500 word chunks
    words = text.split()
    chunks = [" ".join(words[i:i+500]) for i in range(0, len(words), 500)]

    for i, chunk in enumerate(chunks):
        if not chunk.strip():
            continue
        doc_id = f"{role}_{filename}_{i}"

        # delete if already exists
        try:
            collection.delete(ids=[doc_id])
        except:
            pass

        embedding = get_embedding(chunk)
        collection.add(
            documents=[chunk],
            embeddings=[embedding],
            metadatas=[{"role": role, "source": filename}],
            ids=[doc_id]
        )

    return len(chunks)