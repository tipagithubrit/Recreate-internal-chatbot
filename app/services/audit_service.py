from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime
import os

load_dotenv()

client = MongoClient(os.getenv("MONGO_URL"))
db = client["rbac_chatbot"]
audit_logs = db["audit_logs"]

def log_chat(username: str, role: str, question: str, answer: str):
    audit_logs.insert_one({
        "username":  username,
        "role":      role,
        "question":  question,
        "answer":    answer[:500],  # cap answer length
        "timestamp": datetime.utcnow(),
        "type":      "chat"
    })

def log_login(username: str, success: bool):
    audit_logs.insert_one({
        "username":  username,
        "success":   success,
        "timestamp": datetime.utcnow(),
        "type":      "login"
    })

def get_logs(limit: int = 50):
    logs = list(audit_logs.find(
        {},
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit))
    # convert datetime to string
    for log in logs:
        log["timestamp"] = log["timestamp"].strftime("%Y-%m-%d %H:%M:%S")
    return logs