from functools import lru_cache
from typing import Dict, List, Optional

from supabase import Client, create_client

from app.core.config import Settings, get_settings
from app.schemas.lead import DiscoveryRequest, DiscoveryResponse, LeadRecord


class LeadRepository:
    """Persists discovery runs and leads to Supabase with an in-memory dev fallback."""

    def __init__(self, settings: Optional[Settings] = None) -> None:
        self.settings = settings or get_settings()
        self._memory_leads: Dict[str, LeadRecord] = {}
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

    def save_discovery(
        self, request: DiscoveryRequest, response: DiscoveryResponse
    ) -> None:
        """Persist a discovery run and all researched leads."""
        for lead in response.leads:
            if lead.id:
                self._memory_leads[lead.id] = lead

        if not self._client:
            return

        try:
            self._client.table("discovery_runs").insert(
                {
                    "id": response.run_id,
                    "industry": request.industry,
                    "location": request.location,
                    "icp_description": request.icp_description,
                    "credit_usage": response.credit_usage.model_dump(mode="json"),
                    "mock_mode": response.mock_mode,
                }
            ).execute()

            rows = [
                {
                    "id": lead.id,
                    "run_id": response.run_id,
                    "company_name": lead.company_name,
                    "website": lead.website,
                    "industry": lead.industry,
                    "location": lead.location,
                    "description": lead.description,
                    "signals": [s.model_dump(mode="json") for s in lead.signals],
                    "score": lead.score.model_dump(mode="json") if lead.score else None,
                    "outreach": lead.outreach.model_dump(mode="json") if lead.outreach else None,
                    "source_urls": lead.source_urls,
                    "total_score": lead.score.total_score if lead.score else 0,
                    "researched_at": lead.researched_at.isoformat(),
                }
                for lead in response.leads
            ]
            if rows:
                self._client.table("leads").insert(rows).execute()
        except Exception:
            # Keep in-memory results working even if Supabase permissions/tables are not ready.
            pass

    def list_leads(self, limit: int = 50) -> List[LeadRecord]:
        """Return saved leads ordered by highest total score."""
        if self._client:
            res = (
                self._client.table("leads")
                .select("*")
                .order("total_score", desc=True)
                .limit(limit)
                .execute()
            )
            return [LeadRecord(**row) for row in (res.data or [])]

        leads = list(self._memory_leads.values())
        leads.sort(
            key=lambda item: item.score.total_score if item.score else 0,
            reverse=True,
        )
        return leads[:limit]

    def get_lead(self, lead_id: str) -> Optional[LeadRecord]:
        """Fetch a single lead by ID."""
        if self._client:
            res = (
                self._client.table("leads")
                .select("*")
                .eq("id", lead_id)
                .limit(1)
                .execute()
            )
            if res.data:
                return LeadRecord(**res.data[0])
            return None
        return self._memory_leads.get(lead_id)


@lru_cache
def get_lead_repository() -> LeadRepository:
    """Return a shared LeadRepository instance."""
    return LeadRepository()
