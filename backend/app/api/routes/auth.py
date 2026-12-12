from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.db.auth_repository import get_user_repository
from app.services.auth.security import (
    create_access_token,
    hash_password,
    verify_access_token,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Auth"])


class SignupRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=200)
    password: str = Field(..., min_length=6, max_length=128)
    workspace: str = Field(default="My Workspace", max_length=120)


class SigninRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=200)
    password: str = Field(..., min_length=1, max_length=128)


class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    workspace: str
    avatar_url: Optional[str] = None


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    workspace: Optional[str] = Field(default=None, min_length=1, max_length=120)
    avatar_url: Optional[str] = Field(default=None, max_length=2_000_000)


class AuthResponse(BaseModel):
    token: str
    user: UserProfile


def get_current_user(
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    """Validate Bearer token and return the authenticated user."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in.",
        )
    token = authorization.split(" ", 1)[1].strip()
    settings = get_settings()
    claims = verify_access_token(token, settings.APP_SECRET_KEY)
    if not claims or not claims.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or invalid. Please sign in again.",
        )
    repo = get_user_repository()
    user = repo.get_by_id(str(claims["sub"]))
    if not user:
        return {
            "id": str(claims["sub"]),
            "name": str(claims.get("name") or "User"),
            "email": str(claims.get("email") or ""),
            "workspace": str(claims.get("workspace") or "My Workspace"),
            "avatar_url": None,
        }
    return user


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def signup(payload: SignupRequest) -> AuthResponse:
    """Register a new user account and return an access token."""
    repo = get_user_repository()
    if repo.get_by_email(payload.email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Please sign in.",
        )

    pw_hash = hash_password(payload.password)
    user = repo.create_user(
        name=payload.name,
        email=payload.email,
        workspace=payload.workspace,
        password_hash=pw_hash,
    )
    settings = get_settings()
    token = create_access_token(
        {
            "sub": user["id"],
            "email": user["email"],
            "name": user["name"],
            "workspace": user["workspace"],
        },
        secret=settings.APP_SECRET_KEY,
        expire_hours=settings.ACCESS_TOKEN_EXPIRE_HOURS,
    )
    return AuthResponse(token=token, user=UserProfile(**user))


@router.post("/signin", response_model=AuthResponse)
async def signin(payload: SigninRequest) -> AuthResponse:
    """Authenticate an existing user and return an access token."""
    repo = get_user_repository()
    user_row = repo.get_by_email(payload.email)
    if not user_row or not verify_password(payload.password, user_row["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    settings = get_settings()
    token = create_access_token(
        {
            "sub": user_row["id"],
            "email": user_row["email"],
            "name": user_row["name"],
            "workspace": user_row["workspace"],
        },
        secret=settings.APP_SECRET_KEY,
        expire_hours=settings.ACCESS_TOKEN_EXPIRE_HOURS,
    )
    user = {
        "id": user_row["id"],
        "name": user_row["name"],
        "email": user_row["email"],
        "workspace": user_row["workspace"],
    }
    return AuthResponse(token=token, user=UserProfile(**user))


@router.get("/me", response_model=UserProfile)
async def me(current_user: Dict[str, Any] = Depends(get_current_user)) -> UserProfile:
    """Return the currently authenticated user's profile."""
    return UserProfile(**current_user)


@router.patch("/profile", response_model=UserProfile)
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> UserProfile:
    """Update the authenticated user's name, workspace, or avatar DP."""
    repo = get_user_repository()
    updated = repo.update_profile(
        user_id=str(current_user["id"]),
        name=payload.name,
        workspace=payload.workspace,
        avatar_url=payload.avatar_url,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )
    return UserProfile(**updated)
