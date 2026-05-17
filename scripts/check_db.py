import chromadb

client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(name="company_docs")

# Check total documents
total = collection.count()
print(f"Total chunks in ChromaDB: {total}")

# Check finance chunks
results = collection.get(where={"role": "finance"})
print(f"\nFinance chunks: {len(results['ids'])}")

for i, (doc_id, doc) in enumerate(zip(results['ids'], results['documents'])):
    print(f"\n--- Chunk {i+1}: {doc_id} ---")
    print(doc[:300])  # first 300 chars