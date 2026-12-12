from fastapi import APIRouter

from app.core.config import get_settings

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check() -> dict:
    """Return service health and active credit-protection mode."""
    settings = get_settings()
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "olostep_mock_mode": settings.OLOSTEP_MOCK_MODE,
        "max_credits_per_run": settings.OLOSTEP_MAX_CREDITS_PER_RUN,
    }
