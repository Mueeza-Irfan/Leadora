from contextlib import closing
import hashlib
import json
import sqlite3
import time
from pathlib import Path
from typing import Any, Dict, Optional
from urllib.parse import urlparse, urlunparse


def normalize_url(url: str) -> str:
    """Normalize a URL so equivalent URLs share the same cache entry."""
    raw = url.strip()
    if not raw.startswith(("http://", "https://")):
        raw = f"https://{raw}"
    parsed = urlparse(raw)
    scheme = parsed.scheme.lower() or "https"
    netloc = parsed.netloc.lower()
    path = parsed.path.rstrip("/") or ""
    return urlunparse((scheme, netloc, path, "", parsed.query, ""))


class OlostepCache:
    """SQLite-backed TTL cache for Olostep responses to conserve credits."""

    def __init__(self, db_path: Path, ttl_hours: int = 24) -> None:
        self.db_path = db_path
        self.ttl_seconds = max(0, ttl_hours) * 3600
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        return sqlite3.connect(str(self.db_path), timeout=10.0)

    def _init_db(self) -> None:
        with closing(self._connect()) as conn, conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS olostep_cache (
                    cache_key TEXT PRIMARY KEY,
                    endpoint TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    created_at REAL NOT NULL
                )
                """
            )

    @staticmethod
    def build_key(endpoint: str, params: Dict[str, Any]) -> str:
        """Create a deterministic SHA-256 key from endpoint and canonical params."""
        canonical = json.dumps(
            {"endpoint": endpoint, "params": params},
            sort_keys=True,
            ensure_ascii=True,
        )
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()

    def get(self, cache_key: str) -> Optional[Dict[str, Any]]:
        """Return cached response if present and not expired, otherwise None."""
        if self.ttl_seconds <= 0:
            return None
        cutoff = time.time() - self.ttl_seconds
        with closing(self._connect()) as conn, conn:
            row = conn.execute(
                "SELECT payload_json, created_at FROM olostep_cache WHERE cache_key = ?",
                (cache_key,),
            ).fetchone()
            if not row:
                return None
            payload_json, created_at = row
            if created_at < cutoff:
                conn.execute(
                    "DELETE FROM olostep_cache WHERE cache_key = ?", (cache_key,)
                )
                return None
            return json.loads(payload_json)

    def set(self, cache_key: str, endpoint: str, payload: Dict[str, Any]) -> None:
        """Persist a response payload in the local SQLite cache."""
        if self.ttl_seconds <= 0:
            return
        with closing(self._connect()) as conn, conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO olostep_cache
                    (cache_key, endpoint, payload_json, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (cache_key, endpoint, json.dumps(payload), time.time()),
            )
