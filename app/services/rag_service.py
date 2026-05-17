import os
import chromadb
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(name="company_docs")

ROLE_TOPICS = {
    "engineering": "software engineering, technology, architecture, coding, infrastructure, deployment, security, systems",
    "finance":     "finance, revenue, budget, expenses, profit, loss, financial reports, cash flow, margins, quarterly results",
    "hr":          "human resources, employees, leave policy, hiring, benefits, payroll, recruitment, performance",
    "marketing":   "marketing, campaigns, advertising, branding, sales, customers, market strategy, promotions",
    "general":     "company overview, general company information, values, mission, culture",
    "admin":       "anything",
}

def get_embedding(text):
    result = genai.embed_content(
        model="models/gemini-embedding-001",
        content=text,
        task_type="retrieval_query"
    )
    return result["embedding"]

def is_question_relevant(question: str, role: str, history: list) -> bool:
    if role == "admin":
        return True

    topics = ROLE_TOPICS.get(role, "")

    # build last 2 exchanges for context so follow-up questions make sense
    context = ""
    if history:
        recent = history[-4:]  # last 2 user+bot pairs
        for msg in recent:
            label = "User" if msg["role"] == "user" else "Assistant"
            # strip markdown asterisks to avoid confusing the classifier
            clean_text = msg["text"].replace("**", "").replace("*", "")[:200]
            context += f"{label}: {clean_text}\n"

    model = genai.GenerativeModel("gemini-2.5-flash")
    prompt = f"""You are a strict topic classifier for a company chatbot.

Role: '{role}'
Allowed topics: {topics}

{f"Recent conversation context:{chr(10)}{context}" if context else ""}
New question: "{question}"

Is this new question (considering the conversation context) related to the allowed topics?
A follow-up question like "how does that compare" or "tell me more" is allowed if the previous topic was allowed.
Reply with only YES or NO."""

    response = model.generate_content(prompt)
    return "YES" in response.text.strip().upper()

def ask_question(question: str, role: str, history: list = []):
    # Step 1: topic check with history context
    if not is_question_relevant(question, role, history):
        return f"Sorry, your role ({role}) is not authorized to ask about this topic. Please ask questions related to your department only."

    # Step 2: retrieve relevant chunks
    query_embedding = get_embedding(question)

    if role == "admin":
        results = collection.query(query_embeddings=[query_embedding], n_results=5)
    else:
        results = collection.query(query_embeddings=[query_embedding], n_results=5, where={"role": role})

    chunks = results["documents"][0]
    if not chunks:
        return "No relevant information found for your role."

    context = "\n\n".join(chunks)

    # Step 3: build history string
    history_text = ""
    if history:
        for msg in history[-6:]:  # last 3 exchanges
            label = "User" if msg["role"] == "user" else "Assistant"
            history_text += f"{label}: {msg['text']}\n"

    # Step 4: generate answer
    model = genai.GenerativeModel("gemini-2.5-flash")
    prompt = f"""You are a helpful internal assistant for a company.
Use only the context below to answer the question.
If the answer is not in the context, say "I don't have that information."

Context:
{context}

{f"Previous conversation:{chr(10)}{history_text}" if history_text else ""}
User: {question}
Assistant:"""

    response = model.generate_content(prompt)
    return response.text