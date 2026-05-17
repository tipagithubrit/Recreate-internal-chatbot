from pymongo import MongoClient
from dotenv import load_dotenv
from jose import jwt
from datetime import datetime, timedelta
import bcrypt
import os

load_dotenv()

client = MongoClient(os.getenv("MONGO_URL"))
db = client["rbac_chatbot"]
users = db["users"]

SECRET_KEY = os.getenv("SECRET_KEY")

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_admin():
    existing = users.find_one({"username": "admin"})
    if existing:
        if not existing["password"].startswith("$2b$"):
            users.update_one(
                {"username": "admin"},
                {"$set": {"password": hash_password(existing["password"])}}
            )
            print("Admin password hashed!")
        else:
            print("Admin already exists")
        return
    users.insert_one({
        "username": "admin",
        "password": hash_password("admin123"),
        "role": "admin"
    })
    print("Admin created!")

def get_user(username: str, password: str):
    user = users.find_one({"username": username})
    if not user:
        return None
    if user["password"].startswith("$2b$"):
        if not verify_password(password, user["password"]):
            return None
    else:
        # migrate plain text to hashed on login
        if user["password"] != password:
            return None
        users.update_one(
            {"username": username},
            {"$set": {"password": hash_password(password)}}
        )
    return user

def create_token(username, role):
    payload = {
        "sub": username,
        "role": role,
        "exp": datetime.utcnow() + timedelta(hours=1)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")