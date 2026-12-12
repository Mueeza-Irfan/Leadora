from app.schemas.lead import CreditUsage


ENDPOINT_CREDIT_ESTIMATES = {
    "maps": 1,
    "scrapes": 1,
    "answers": 3,
    "crawls": 1,  # multiplied by max_pages
}


class CreditBudgetExceeded(RuntimeError):
    """Raised when a run would exceed its configured Olostep credit cap."""


class CreditTracker:
    """Tracks and enforces per-run Olostep credit limits."""

    def __init__(self, budget_limit: int) -> None:
        self.budget_limit = max(1, budget_limit)
        self.estimated_credits_used = 0
        self.cache_hits = 0
        self.live_requests = 0

    def record_cache_hit(self) -> None:
        """Record a request served from cache at zero credit cost."""
        self.cache_hits += 1

    def check_and_reserve(self, endpoint: str, units: int = 1) -> int:
        """Validate remaining budget and reserve estimated credits for a live call."""
        cost = ENDPOINT_CREDIT_ESTIMATES.get(endpoint, 1) * max(1, units)
        if self.estimated_credits_used + cost > self.budget_limit:
            raise CreditBudgetExceeded(
                f"Olostep run credit cap reached ({self.estimated_credits_used}/{self.budget_limit}); "
                f"cannot execute '{endpoint}' (estimated cost: {cost})."
            )
        self.estimated_credits_used += cost
        self.live_requests += 1
        return cost

    def summary(self) -> CreditUsage:
        """Return a serializable credit usage snapshot."""
        remaining = max(0, self.budget_limit - self.estimated_credits_used)
        return CreditUsage(
            estimated_credits_used=self.estimated_credits_used,
            cache_hits=self.cache_hits,
            live_requests=self.live_requests,
            budget_limit=self.budget_limit,
            remaining_run_budget=remaining,
        )
