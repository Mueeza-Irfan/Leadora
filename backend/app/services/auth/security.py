import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any, Dict, Optional


def hash_password(password: str) -> str:
    """Hash a plaintext password using PBKDF2-HMAC-SHA256 with a random salt."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000
    ).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored salt$digest hash."""
    if "$" not in stored_hash:
        return False
    salt, expected_digest = stored_hash.split("$", 1)
    actual_digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000
    ).hex()
    return hmac.compare_digest(actual_digest, expected_digest)


def _b64_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64_decode(text: str) -> bytes:
    padding = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode((text + padding).encode("ascii"))


def create_access_token(
    payload: Dict[str, Any], secret: str, expire_hours: int = 72
) -> str:
    """Create an HMAC-SHA256 signed bearer token with expiration."""
    header = _b64_encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode("utf-8"))
    claims = {**payload, "exp": int(time.time()) + expire_hours * 3600}
    body = _b64_encode(json.dumps(claims, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header}.{body}".encode("ascii")
    sig = _b64_encode(
        hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    )
    return f"{header}.{body}.{sig}"


def verify_access_token(token: str, secret: str) -> Optional[Dict[str, Any]]:
    """Verify token signature and expiration; return claims dict or None."""
    parts = token.split(".")
    if len(parts) != 3:
        return None
    header, body, sig = parts
    signing_input = f"{header}.{body}".encode("ascii")
    expected_sig = _b64_encode(
        hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    )
    if not hmac.compare_digest(sig, expected_sig):
        return None
    try:
        claims = json.loads(_b64_decode(body).decode("utf-8"))
    except Exception:
        return None
    if int(claims.get("exp", 0)) < int(time.time()):
        return None
    return claims
