"""
Lab 07 — Python + FastAPI Reference Backend (Port 8000)
Clean Layered Architecture:
  Layer 1: HTTP Middleware, Pydantic Schemas & FastAPI Router/Depends()
  Layer 2: Domain Service (Auth, RBAC, Ownership, Business Rules)
  Layer 3: Repository / DAO (Parameterized sqlite3)

Implements the EXACT same API contract as demo-node/server.mjs (:3001).
Run: uvicorn main:app --host 127.0.0.1 --port 8000 --reload
"""

from __future__ import annotations

import hashlib
import hmac
import os
import re
import secrets
import sqlite3
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal, Optional

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = os.environ.get("DB_PATH", str(BASE_DIR / "lab07_python.db"))
SESSION_TTL_MS = 60 * 60 * 1000  # 1 hour

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
USERNAME_RE = re.compile(r"^[a-zA-Z0-9_.-]+$")


# ============================================================================
# Security Utilities: Salted Scrypt Password Hashing & Constant-Time Verify
# ============================================================================
def hash_password(plain_password: str) -> str:
    salt = secrets.token_hex(16)
    derived = hashlib.scrypt(
        plain_password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        dklen=32,
    ).hex()
    return f"scrypt${salt}${derived}"


def verify_password(plain_password: str, stored_hash: str) -> bool:
    parts = (stored_hash or "").split("$")
    if len(parts) != 3 or parts[0] != "scrypt":
        return False
    _, salt, expected_hex = parts
    actual_hex = hashlib.scrypt(
        plain_password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        dklen=32,
    ).hex()
    return hmac.compare_digest(actual_hex, expected_hex)


def generate_session_token() -> str:
    return secrets.token_hex(32)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def now_ms() -> int:
    return int(time.time() * 1000)


# ============================================================================
# Layer 3: Repository / DAO (100% Parameterized SQLite Queries)
# ============================================================================
class SqliteRepository:
    def __init__(self, db_path: str) -> None:
        self.db_path = db_path
        self.init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        return conn

    def init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT NOT NULL UNIQUE,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'student',
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    expires_at INTEGER NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                );
                CREATE TABLE IF NOT EXISTS tasks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'todo',
                    priority INTEGER NOT NULL DEFAULT 3,
                    owner_id INTEGER NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
                );
                CREATE INDEX IF NOT EXISTS idx_tasks_owner_status
                    ON tasks(owner_id, status);
                """
            )

    def find_user_by_username(self, username: str) -> Optional[dict]:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT id, username, email, password_hash, role FROM users WHERE username = ?",
                (username,),
            ).fetchone()
            return dict(row) if row else None

    def find_user_by_email(self, email: str) -> Optional[dict]:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT id, username, email, role FROM users WHERE email = ?",
                (email,),
            ).fetchone()
            return dict(row) if row else None

    def create_user(
        self, username: str, email: str, password_hash: str, role: str = "student"
    ) -> dict:
        created_at = now_iso()
        with self._connect() as conn:
            cur = conn.execute(
                "INSERT INTO users (username, email, password_hash, role, created_at) "
                "VALUES (?, ?, ?, ?, ?)",
                (username, email, password_hash, role, created_at),
            )
            return {
                "id": int(cur.lastrowid),
                "username": username,
                "email": email,
                "role": role,
            }

    def create_session(self, token: str, user_id: int, expires_at: int) -> None:
        with self._connect() as conn:
            conn.execute(
                "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
                (token, user_id, expires_at),
            )

    def find_session_with_user(self, token: str) -> Optional[dict]:
        with self._connect() as conn:
            row = conn.execute(
                """
                SELECT s.token, s.expires_at, u.id, u.username, u.email, u.role
                FROM sessions s
                JOIN users u ON u.id = s.user_id
                WHERE s.token = ?
                """,
                (token,),
            ).fetchone()
            return dict(row) if row else None

    def delete_session(self, token: str) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))

    def list_tasks(
        self,
        owner_id: Optional[int] = None,
        task_status: Optional[str] = None,
        q: Optional[str] = None,
    ) -> list[dict]:
        clauses: list[str] = []
        params: list[object] = []
        if owner_id is not None:
            clauses.append("t.owner_id = ?")
            params.append(owner_id)
        if task_status:
            clauses.append("t.status = ?")
            params.append(task_status)
        if q:
            clauses.append("LOWER(t.title) LIKE ?")
            params.append(f"%{q.lower()}%")

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        sql = f"""
            SELECT t.id, t.title, t.status, t.priority,
                   t.owner_id AS ownerId, u.username AS ownerUsername,
                   t.created_at AS createdAt
            FROM tasks t
            JOIN users u ON u.id = t.owner_id
            {where_sql}
            ORDER BY t.priority DESC, t.id DESC
        """
        with self._connect() as conn:
            rows = conn.execute(sql, tuple(params)).fetchall()
            return [dict(r) for r in rows]

    def find_task_by_id(self, task_id: int) -> Optional[dict]:
        with self._connect() as conn:
            row = conn.execute(
                """
                SELECT t.id, t.title, t.status, t.priority,
                       t.owner_id AS ownerId, u.username AS ownerUsername,
                       t.created_at AS createdAt
                FROM tasks t
                JOIN users u ON u.id = t.owner_id
                WHERE t.id = ?
                """,
                (task_id,),
            ).fetchone()
            return dict(row) if row else None

    def create_task(self, title: str, priority: int, owner_id: int) -> dict:
        created_at = now_iso()
        with self._connect() as conn:
            cur = conn.execute(
                "INSERT INTO tasks (title, status, priority, owner_id, created_at) "
                "VALUES (?, 'todo', ?, ?, ?)",
                (title, priority, owner_id, created_at),
            )
            task_id = int(cur.lastrowid)
        task = self.find_task_by_id(task_id)
        assert task is not None
        return task

    def update_task(self, task_id: int, title: str, task_status: str, priority: int) -> dict:
        with self._connect() as conn:
            conn.execute(
                "UPDATE tasks SET title = ?, status = ?, priority = ? WHERE id = ?",
                (title, task_status, priority, task_id),
            )
        task = self.find_task_by_id(task_id)
        assert task is not None
        return task

    def delete_task(self, task_id: int) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
            return cur.rowcount > 0

    def get_audit_stats(self, current_ms: int) -> dict:
        with self._connect() as conn:
            total_users = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
            total_tasks = conn.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]
            active_sessions = conn.execute(
                "SELECT COUNT(*) FROM sessions WHERE expires_at > ?",
                (current_ms,),
            ).fetchone()[0]
            return {
                "totalUsers": int(total_users),
                "totalTasks": int(total_tasks),
                "activeSessions": int(active_sessions),
            }


# ============================================================================
# Layer 2: Domain Service (Pure Business Logic)
# ============================================================================
class BackendService:
    def __init__(self, repo: SqliteRepository) -> None:
        self.repo = repo
        self.seed_demo_data()

    def seed_demo_data(self) -> None:
        alice = self.repo.find_user_by_username("alice")
        if not alice:
            alice = self.repo.create_user(
                "alice", "alice@fcu.edu.tw", hash_password("Student#2026"), role="student"
            )
            self.repo.create_task(
                "Compare Express middleware vs FastAPI Depends()", 5, alice["id"]
            )
            self.repo.create_task(
                "Run EXPLAIN QUERY PLAN on indexed tasks table", 4, alice["id"]
            )

        admin = self.repo.find_user_by_username("admin")
        if not admin:
            admin = self.repo.create_user(
                "admin", "admin@fcu.edu.tw", hash_password("Admin#2026"), role="admin"
            )
            self.repo.create_task(
                "Audit RBAC guards and scrypt password hashes", 5, admin["id"]
            )

    def register(self, username: str, email: str, password: str) -> dict:
        clean_email = email.strip().lower()
        if self.repo.find_user_by_username(username) or self.repo.find_user_by_email(clean_email):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username or email already exists",
            )
        user = self.repo.create_user(username, clean_email, hash_password(password), role="student")
        return {"user": user}

    def login(self, username: str, password: str) -> dict:
        record = self.repo.find_user_by_username(username.strip())
        if not record or not verify_password(password, record["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username or password",
            )
        token = generate_session_token()
        self.repo.create_session(token, record["id"], now_ms() + SESSION_TTL_MS)
        return {
            "token": token,
            "tokenType": "Bearer",
            "user": {
                "id": record["id"],
                "username": record["username"],
                "email": record["email"],
                "role": record["role"],
            },
        }

    def authenticate_token(self, token: Optional[str]) -> Optional[dict]:
        if not token:
            return None
        session = self.repo.find_session_with_user(token)
        if not session:
            return None
        if session["expires_at"] <= now_ms():
            self.repo.delete_session(token)
            return None
        return {
            "id": session["id"],
            "username": session["username"],
            "email": session["email"],
            "role": session["role"],
        }

    def logout(self, token: str) -> dict:
        self.repo.delete_session(token)
        return {"message": "Logged out"}

    def list_tasks(
        self, user: dict, task_status: Optional[str], q: Optional[str]
    ) -> dict:
        valid_status = task_status if task_status in ("todo", "done") else None
        owner_filter = None if user["role"] == "admin" else user["id"]
        clean_q = q.strip() if q and q.strip() else None
        items = self.repo.list_tasks(owner_id=owner_filter, task_status=valid_status, q=clean_q)
        return {"items": items, "total": len(items)}

    def create_task(self, user: dict, title: str, priority: int) -> dict:
        item = self.repo.create_task(title.strip(), priority, user["id"])
        return {"item": item}

    def update_task(
        self,
        user: dict,
        task_id: int,
        title: Optional[str],
        task_status: Optional[str],
        priority: Optional[int],
    ) -> dict:
        existing = self.repo.find_task_by_id(task_id)
        if not existing:
            raise HTTPException(status_code=404, detail="Task not found")
        if existing["ownerId"] != user["id"] and user["role"] != "admin":
            raise HTTPException(status_code=403, detail="Not authorized to modify this task")

        next_title = title.strip() if title is not None else existing["title"]
        next_status = task_status if task_status is not None else existing["status"]
        next_priority = priority if priority is not None else existing["priority"]
        item = self.repo.update_task(task_id, next_title, next_status, next_priority)
        return {"item": item}

    def delete_task(self, user: dict, task_id: int) -> dict:
        existing = self.repo.find_task_by_id(task_id)
        if not existing:
            raise HTTPException(status_code=404, detail="Task not found")
        if existing["ownerId"] != user["id"] and user["role"] != "admin":
            raise HTTPException(status_code=403, detail="Not authorized to delete this task")
        self.repo.delete_task(task_id)
        return {"deleted": True, "id": task_id}

    def get_admin_audit(self, user: dict) -> dict:
        if user["role"] != "admin":
            raise HTTPException(status_code=403, detail="Admin role required")
        stats = self.repo.get_audit_stats(now_ms())
        return {**stats, "engine": "python-fastapi"}


# ============================================================================
# Layer 1: Pydantic v2 Schemas, FastAPI Middleware & Depends() Controllers
# ============================================================================
class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=24)
    email: str
    password: str = Field(min_length=8, max_length=128)

    @field_validator("username")
    @classmethod
    def check_username(cls, v: str) -> str:
        cleaned = v.strip()
        if not USERNAME_RE.match(cleaned):
            raise ValueError("username must be alphanumeric/._- characters")
        return cleaned

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if not EMAIL_RE.match(cleaned):
            raise ValueError("email must be a valid address")
        return cleaned


class LoginRequest(BaseModel):
    username: str = Field(min_length=1)
    password: str = Field(min_length=1)


class CreateTaskRequest(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    priority: int = Field(default=3, ge=1, le=5)

    @field_validator("title")
    @classmethod
    def check_non_blank(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("title must not be blank")
        return cleaned


class UpdateTaskRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=120)
    status: Optional[Literal["todo", "done"]] = None
    priority: Optional[int] = Field(default=None, ge=1, le=5)


repo = SqliteRepository(DB_PATH)
service = BackendService(repo)

app = FastAPI(
    title="Ch07 Dual-Backend Contract API (Python FastAPI)",
    version="1.0.0",
    description="Clean layered FastAPI backend matching Node.js Express (:3001) contract 100%.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    expose_headers=["X-Response-Time", "X-Backend-Engine"],
)


@app.middleware("http")
async def add_timing_and_security_headers(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000.0
    response.headers["X-Response-Time"] = f"{elapsed_ms:.2f}ms"
    response.headers["X-Backend-Engine"] = "python-fastapi"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


def extract_token(request: Request) -> Optional[str]:
    auth = request.headers.get("authorization", "")
    if auth.startswith("Bearer "):
        return auth[7:].strip()
    return request.cookies.get("sid")


def get_current_auth(request: Request) -> tuple[str, dict]:
    token = extract_token(request)
    user = service.authenticate_token(token)
    if not token or not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )
    return token, user


def require_admin(auth: tuple[str, dict] = Depends(get_current_auth)) -> dict:
    _, user = auth
    if user["role"] != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin role required")
    return user


@app.get("/api/health")
def health():
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    return {
        "status": "ok",
        "engine": "python-fastapi",
        "runtime": f"Python {py_ver}",
        "db": "sqlite",
    }


@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    return service.register(payload.username, payload.email, payload.password)


@app.post("/api/auth/login")
def login(payload: LoginRequest, response: Response):
    result = service.login(payload.username, payload.password)
    response.set_cookie(
        key="sid",
        value=result["token"],
        httponly=True,
        samesite="lax",
        path="/",
        max_age=SESSION_TTL_MS // 1000,
    )
    return result


@app.post("/api/auth/logout")
def logout(response: Response, auth: tuple[str, dict] = Depends(get_current_auth)):
    token, _ = auth
    result = service.logout(token)
    response.delete_cookie(key="sid", path="/")
    return result


@app.get("/api/auth/me")
def me(auth: tuple[str, dict] = Depends(get_current_auth)):
    _, user = auth
    return {"user": user}


@app.get("/api/tasks")
def list_tasks(
    task_status: Optional[str] = Query(default=None, alias="status"),
    q: Optional[str] = Query(default=None),
    auth: tuple[str, dict] = Depends(get_current_auth),
):
    _, user = auth
    return service.list_tasks(user, task_status, q)


@app.post("/api/tasks", status_code=status.HTTP_201_CREATED)
def create_task(payload: CreateTaskRequest, auth: tuple[str, dict] = Depends(get_current_auth)):
    _, user = auth
    return service.create_task(user, payload.title, payload.priority)


@app.patch("/api/tasks/{task_id}")
def update_task(
    task_id: int,
    payload: UpdateTaskRequest,
    auth: tuple[str, dict] = Depends(get_current_auth),
):
    _, user = auth
    return service.update_task(user, task_id, payload.title, payload.status, payload.priority)


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int, auth: tuple[str, dict] = Depends(get_current_auth)):
    _, user = auth
    return service.delete_task(user, task_id)


@app.get("/api/admin/audit")
def admin_audit(admin_user: dict = Depends(require_admin)):
    return service.get_admin_audit(admin_user)
