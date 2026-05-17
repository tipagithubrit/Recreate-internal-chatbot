import os
import chromadb
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(name="company_docs")

ROLES = ["engineering", "finance", "hr", "marketing", "general"]

def get_embedding(text):
    result = genai.embed_content(
        model="models/gemini-embedding-001",
        content=text,
        task_type="retrieval_document"
    )
    return result["embedding"]

def ingest_all():
    for role in ROLES:
        folder_path = f"../ds-rpc-01/resources/data/{role}"

        if not os.path.exists(folder_path):
            print(f"Folder not found: {folder_path}, skipping...")
            continue

        for filename in os.listdir(folder_path):
            file_path = os.path.join(folder_path, filename)

            with open(file_path, "r", encoding="utf-8") as f:
                text = f.read()

            words = text.split()
            chunks = [" ".join(words[i:i+500]) for i in range(0, len(words), 500)]

            for i, chunk in enumerate(chunks):
                doc_id = f"{role}_{filename}_{i}"
                embedding = get_embedding(chunk)

                collection.add(
                    documents=[chunk],
                    embeddings=[embedding],
                    metadatas=[{"role": role, "source": filename}],
                    ids=[doc_id]
                )
                print(f"Ingested: {doc_id}")

    print("\nAll documents ingested successfully!")

if __name__ == "__main__":
    ingest_all()