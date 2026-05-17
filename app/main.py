from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Request
from fastapi.security import OAuth2PasswordBearer
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from pydantic import BaseModel
from jose import jwt, JWTError
from dotenv import load_dotenv
from app.services.auth_service import create_admin, get_user, create_token, users
from app.services.rag_service import ask_question
from app.services.ingest_service import ingest_text
from app.services.audit_service import log_chat, log_login, get_logs
from app.utils.file_parser import parse_file
import os

load_dotenv()

limiter = Limiter(key_func=get_remote_address)
app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = os.getenv("SECRET_KEY")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

VALID_ROLES = ["engineering", "finance", "hr", "marketing", "general"]

class LoginRequest(BaseModel):
    username: str
    password: str

class CreateUserRequest(BaseModel):
    username: str
    password: str
    role: str

class UpdateRoleRequest(BaseModel):
    username: str
    role: str

class ChatRequest(BaseModel):
    question: str
    history: list = []

# ── Auth helpers ───────────────────────────────────────────────
def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ── Startup ────────────────────────────────────────────────────
@app.on_event("startup")
def startup():
    create_admin()

# ── Auth routes ────────────────────────────────────────────────
@app.post("/login")
@limiter.limit("5/minute")
def login(request: Request, body: LoginRequest):
    user = get_user(body.username, body.password)
    if not user:
        log_login(body.username, success=False)
        return {"success": False, "message": "Invalid credentials"}
    log_login(body.username, success=True)
    token = create_token(user["username"], user["role"])
    return {"access_token": token, "token_type": "bearer", "role": user["role"]}

@app.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return {"username": current_user["sub"], "role": current_user["role"]}

# ── Chat route ─────────────────────────────────────────────────
@app.post("/chat")
@limiter.limit("10/minute")
def chat_endpoint(request: Request, body: ChatRequest, current_user: dict = Depends(get_current_user)):
    answer = ask_question(question=body.question, role=current_user["role"], history=body.history)
    log_chat(username=current_user["sub"], role=current_user["role"], question=body.question, answer=answer)
    return {"question": body.question, "answer": answer, "role": current_user["role"]}

# ── Admin: user management ─────────────────────────────────────
@app.get("/admin/users")
def list_users(_: dict = Depends(require_admin)):
    all_users = list(users.find({}, {"_id": 0, "password": 0}))
    return all_users

@app.post("/admin/create-user")
def create_user(body: CreateUserRequest, _: dict = Depends(require_admin)):
    if body.role not in VALID_ROLES + ["admin"]:
        raise HTTPException(status_code=400, detail=f"Invalid role")
    if users.find_one({"username": body.username}):
        raise HTTPException(status_code=400, detail="User already exists")
    from app.services.auth_service import hash_password
    users.insert_one({"username": body.username, "password": hash_password(body.password), "role": body.role})
    return {"success": True, "message": f"User '{body.username}' created with role '{body.role}'"}

@app.put("/admin/update-role")
def update_role(body: UpdateRoleRequest, _: dict = Depends(require_admin)):
    if body.role not in VALID_ROLES + ["admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    result = users.update_one({"username": body.username}, {"$set": {"role": body.role}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"success": True, "message": f"Role updated to '{body.role}'"}

@app.delete("/admin/delete-user/{username}")
def delete_user(username: str, _: dict = Depends(require_admin)):
    if username == "admin":
        raise HTTPException(status_code=400, detail="Cannot delete admin")
    result = users.delete_one({"username": username})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"success": True, "message": f"User '{username}' deleted"}

@app.get("/admin/logs")
def get_audit_logs(_: dict = Depends(require_admin)):
    return get_logs(limit=100)

# ── Admin: document upload ─────────────────────────────────────
@app.post("/admin/upload")
async def upload_document(
    file: UploadFile = File(...),
    role: str = Form(...),
    _: dict = Depends(require_admin)
):
    if role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Invalid role")

    file_bytes = await file.read()

    try:
        text = parse_file(file.filename, file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file")

    chunks_count = ingest_text(text, file.filename, role)

    return {
        "success": True,
        "message": f"'{file.filename}' uploaded and ingested into '{role}' with {chunks_count} chunks"
    }