from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    """Application settings with built-in Olostep credit safeguards."""

    APP_NAME: str = "Leadora API (IntentFlow AI)"
    APP_VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    # CORS for Next.js frontend
    FRONTEND_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # Olostep API
    OLOSTEP_API_KEY: str = ""
    OLOSTEP_BASE_URL: str = "https://api.olostep.com/v1"
    OLOSTEP_TIMEOUT_SECONDS: float = 45.0

    # Credit-saving guardrails (for 5,000 credit hackathon budget)
    OLOSTEP_MOCK_MODE: bool = True
    OLOSTEP_MAX_CREDITS_PER_RUN: int = 60
    OLOSTEP_MAX_SCRAPES_PER_COMPANY: int = 3
    OLOSTEP_MAX_CRAWL_PAGES: int = 5
    OLOSTEP_CACHE_TTL_HOURS: int = 24

    # LLM API (OpenAI-compatible or custom provider)
    LLM_API_KEY: str = ""
    LLM_BASE_URL: str = "https://api.openai.com/v1"
    LLM_MODEL: str = "gpt-4o-mini"

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""

    # Auth
    APP_SECRET_KEY: str = "leadora-dev-secret-change-in-prod"
    ACCESS_TOKEN_EXPIRE_HOURS: int = 72

    model_config = SettingsConfigDict(
        env_file=[str(ROOT_DIR / ".env"), str(BACKEND_DIR / ".env")],
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
