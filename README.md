# 🔐 Recreate Internal AI Assistant
### RAG-Based Chatbot with Role-Based Access Control

> An enterprise-grade internal knowledge assistant built for Recreate Technologies — powered by Google Gemini, ChromaDB, and FastAPI, with a React frontend and full role-based access control.

---

## 🚀 Live Demo

| Service | URL |
|---|---|
| Frontend | [Recreate.vercel.app](#) |
| Backend API | [Recreate-api.onrender.com/docs](#) |

---

## 📌 Problem Statement

Internal company knowledge is scattered across departments — finance reports, HR policies, engineering docs, marketing briefs. Employees often access information they shouldn't, and finding the right answer takes too long.

**Recreate AI Assistant** solves this by:
- Letting employees ask questions in natural language
- Returning answers **only from their department's documents**
- Blocking cross-department data access automatically
- Giving admins full control over users and documents

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
│         Login → Chat UI → Admin Panel                    │
└──────────────────────┬──────────────────────────────────┘
                       │ JWT Bearer Token
┌──────────────────────▼──────────────────────────────────┐
│                   FastAPI Backend                         │
│   Auth → Rate Limiting → Role Check → RAG Pipeline       │
└────┬──────────────────┬────────────────┬────────────────┘
     │                  │                │
┌────▼────┐      ┌──────▼──────┐  ┌─────▼──────┐
│ MongoDB │      │  ChromaDB   │  │   Gemini   │
│  Users  │      │  Vectors +  │  │    LLM +   │
│  Audit  │      │  Role Tags  │  │ Embeddings │
└─────────┘      └─────────────┘  └────────────┘
```

### How RAG + RBAC works together

```
User asks question
       ↓
Topic classifier (Gemini) checks if question matches user's role
       ↓
Question embedded → ChromaDB queried WITH role filter
       ↓
Only matching department chunks retrieved
       ↓
Gemini generates answer from filtered context
       ↓
Answer returned (with full conversation history)
```

---

## ✨ Features

### 🔐 Authentication & Security
- JWT-based authentication with configurable expiry
- bcrypt password hashing
- Role-Based Access Control (RBAC) with 6 roles
- Rate limiting — 5 req/min on login, 10 req/min on chat
- Topic-based query filtering per role

### 🤖 AI & RAG Pipeline
- Google Gemini embeddings (`gemini-embedding-001`)
- ChromaDB vector store with metadata filtering
- Multi-turn conversation history (last 3 exchanges)
- Intelligent follow-up question handling
- Markdown + table rendering in chat UI

### 👨‍💼 Admin Panel
- Create, update roles, delete users
- Upload documents (PDF, DOCX, TXT, Excel, CSV)
- Auto-chunking (500 words) + embedding + ingestion
- Audit logs with login and chat history
- Real-time stats dashboard

### 📄 Document Support
| Format | How it's processed |
|---|---|
| PDF | Text extracted page by page |
| DOCX | Paragraphs extracted |
| TXT / MD | Direct read |
| Excel / CSV | Each row converted to readable sentence |

---

## 🎭 Roles & Access

| Role | Can Access |
|---|---|
| `admin` | Everything — all departments + admin panel |
| `engineering` | Engineering docs only |
| `finance` | Finance docs only |
| `hr` | HR docs only |
| `marketing` | Marketing docs only |
| `general` | General company docs only |

**Example:**
```
fin_user asks → "What is the tech stack?"
→ Topic classifier: ❌ Not a finance topic
→ Response: "Sorry, not authorized to ask about this topic"

fin_user asks → "What was Q3 revenue?"
→ Topic classifier: ✅ Finance topic
→ ChromaDB filter: role = "finance"
→ Response: "Q3 revenue was $2.1 billion..."
```

---

## 🛠️ Tech Stack

### Backend
| Tech | Purpose |
|---|---|
| FastAPI | REST API framework |
| MongoDB Atlas | User store + audit logs |
| ChromaDB | Vector database |
| Google Gemini | LLM + embeddings |
| bcrypt | Password hashing |
| JWT (python-jose) | Authentication tokens |
| slowapi | Rate limiting |
| pypdf + python-docx + pandas | File parsing |

### Frontend
| Tech | Purpose |
|---|---|
| React 18 | UI framework |
| Vite | Build tool |
| Tailwind CSS | Styling |
| Axios | API calls |
| react-markdown + remark-gfm | Markdown + table rendering |

---

## 📁 Project Structure

```
ds-rpc-01/
├── app/
│   ├── main.py                  # FastAPI routes + rate limiting
│   ├── services/
│   │   ├── auth_service.py      # JWT + bcrypt auth
│   │   ├── rag_service.py       # RAG pipeline + topic classifier
│   │   ├── ingest_service.py    # Chunking + embedding + ChromaDB
│   │   └── audit_service.py     # MongoDB audit logging
│   └── utils/
│       └── file_parser.py       # PDF/DOCX/Excel → text
├── scripts/
│   ├── ingest.py                # Bulk ingestion script
│   └── seed_admin.py            # Seed users script
├── data/
│   ├── engineering/
│   ├── finance/
│   ├── hr/
│   ├── marketing/
│   └── general/
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Chat.jsx
│       │   └── AdminPanel.jsx
│       └── components/
│           ├── UserManagement.jsx
│           ├── DocumentUpload.jsx
│           └── AuditLogs.jsx
└── chroma_db/                   # Local vector store
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB Atlas account
- Google AI Studio API key

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/ds-rpc-01.git
cd ds-rpc-01
```

### 2. Setup environment
```bash
cp .env.example .env
# Fill in your keys
```

```env
MONGO_URL=mongodb+srv://...
GEMINI_API_KEY=AIza...
SECRET_KEY=your-random-secret-key
```

### 3. Install backend dependencies
```bash
pip install -r requirements.txt
```

### 4. Seed users + ingest documents
```bash
python scripts/seed_admin.py
python scripts/ingest.py
```

### 5. Start backend
```bash
python -m uvicorn app.main:app --reload
```

### 6. Start frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 🔑 Default Credentials

| Username | Password | Role |
|---|---|---|
| admin | admin123 | Admin |
| eng_user | pass123 | Engineering |
| fin_user | pass123 | Finance |
| hr_user | pass123 | HR |
| mkt_user | pass123 | Marketing |
| gen_user | pass123 | General |

> ⚠️ Change passwords after first login in production

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/login` | ❌ | Get JWT token |
| GET | `/me` | ✅ | Get current user |
| POST | `/chat` | ✅ | Ask a question |
| GET | `/admin/users` | Admin | List all users |
| POST | `/admin/create-user` | Admin | Create user |
| PUT | `/admin/update-role` | Admin | Change user role |
| DELETE | `/admin/delete-user/{username}` | Admin | Delete user |
| POST | `/admin/upload` | Admin | Upload document |
| GET | `/admin/logs` | Admin | View audit logs |

---

## 🔒 Security Highlights

- Passwords hashed with **bcrypt** (never stored as plain text)
- JWT tokens expire after **1 hour**
- Rate limiting prevents **brute force** and **API abuse**
- RBAC enforced at **both retrieval and topic level**
- Audit logs track every login attempt and chat query
- CORS restricted to frontend origin only

---

## 📊 Audit Logging

Every event is logged to MongoDB:

```json
{
  "username": "fin_user",
  "role": "finance",
  "type": "chat",
  "question": "What was Q3 revenue?",
  "answer": "Q3 revenue was $2.1 billion...",
  "timestamp": "2025-05-17T10:30:00"
}
```

Admins can view all logs filtered by type (chat / login) in the Admin Panel.

---

## 🙋 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [linkedin.com/in/yourprofile](https://linkedin.com/in/yourprofile)

---

## 📄 License

This project is part of the [Codebasics Gen AI Resume Project Challenge](https://codebasics.io/challenge/codebasics-gen-ai-data-science-resume-project-challenge).
