from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")

# Connect
client = MongoClient(MONGO_URL)
db = client["rbac_chatbot"]
users = db["users"]

# Insert admin
users.insert_one({
    "username": "admin",
    "password": "admin123",
    "role": "admin"
})

print("Admin created!")

# Read back
user = users.find_one({"username": "admin"})
print("Found in DB:", user)