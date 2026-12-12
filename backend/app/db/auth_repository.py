import sqlite3
import uuid
from contextlib import closing
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, Optional

from supabase import Client, create_client

from app.core.config import BACKEND_DIR, Settings, get_settings


class UserRepository:
    """Persists registered users to Supabase with a durable SQLite fallback."""

    def __init__(
        self,
        settings: Optional[Settings] = None,
        db_path: Optional[Path] = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.db_path = db_path or (BACKEND_DIR / ".cache" / "users.db")
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_sqlite()

        self._client: Optional[Client] = None
        url = (self.settings.SUPABASE_URL or "").strip()
        key = (self.settings.SUPABASE_KEY or "").strip()
        if (
            url.startswith(("https://", "http://"))
            and key
            and not key.startswith("your_")
        ):
            try:
                self._client = create_client(url, key)
            except Exception:
                self._client = None

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path), timeout=10.0)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_sqlite(self) -> None:
        with closing(self._connect()) as conn, conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    workspace TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    avatar_url TEXT DEFAULT '',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
                """
            )

    def get_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        normalized = email.strip().lower()
        if self._client:
            try:
                res = (
                    self._client.table("users")
                    .select("*")
                    .eq("email", normalized)
                    .limit(1)
                    .execute()
                )
                if res.data:
                    return dict(res.data[0])
            except Exception:
                pass

        with closing(self._connect()) as conn:
            row = conn.execute(
                "SELECT id, name, email, workspace, password_hash FROM users WHERE email = ?",
                (normalized,),
            ).fetchone()
            return dict(row) if row else None

    def get_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        if self._client:
            try:
                res = (
                    self._client.table("users")
                    .select("id, name, email, workspace")
                    .eq("id", user_id)
                    .limit(1)
                    .execute()
                )
                if res.data:
                    return dict(res.data[0])
            except Exception:
                pass

        with closing(self._connect()) as conn:
            row = conn.execute(
                "SELECT id, name, email, workspace, COALESCE(avatar_url, '') AS avatar_url FROM users WHERE id = ?",
                (user_id,),
            ).fetchone()
            return dict(row) if row else None

    def update_profile(
        self,
        user_id: str,
        name: Optional[str] = None,
        workspace: Optional[str] = None,
        avatar_url: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        updates: Dict[str, Any] = {}
        if name is not None and name.strip():
            updates["name"] = name.strip()
        if workspace is not None and workspace.strip():
            updates["workspace"] = workspace.strip()
        if avatar_url is not None:
            updates["avatar_url"] = avatar_url

        if updates and self._client:
            try:
                self._client.table("users").update(updates).eq("id", user_id).execute()
            except Exception:
                pass

        if updates:
            set_clauses = ", ".join(f"{k} = ?" for k in updates)
            values = list(updates.values()) + [user_id]
            with closing(self._connect()) as conn, conn:
                conn.execute(f"UPDATE users SET {set_clauses} WHERE id = ?", values)

        return self.get_by_id(user_id)

    def create_user(
        self, name: str, email: str, workspace: str, password_hash: str
    ) -> Dict[str, Any]:
        user_id = str(uuid.uuid4())
        normalized = email.strip().lower()
        record = {
            "id": user_id,
            "name": name.strip(),
            "email": normalized,
            "workspace": workspace.strip() or "My Workspace",
            "password_hash": password_hash,
        }

        if self._client:
            try:
                self._client.table("users").insert(record).execute()
            except Exception:
                pass

        with closing(self._connect()) as conn, conn:
            conn.execute(
                """
                INSERT INTO users (id, name, email, workspace, password_hash)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    record["id"],
                    record["name"],
                    record["email"],
                    record["workspace"],
                    record["password_hash"],
                ),
            )

        return {
            "id": record["id"],
            "name": record["name"],
            "email": record["email"],
            "workspace": record["workspace"],
        }


@lru_cache
def get_user_repository() -> UserRepository:
    return UserRepository()
