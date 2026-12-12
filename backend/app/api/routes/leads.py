from typing import List

from fastapi import APIRouter, HTTPException, Response

from app.agents.lead_agent import LeadResearchAgent
from app.db.repository import get_lead_repository
from app.schemas.lead import DiscoveryRequest, DiscoveryResponse, LeadRecord
from app.services.export.csv_exporter import leads_to_csv

router = APIRouter(prefix="/leads", tags=["Leads"])


@router.post("/discover", response_model=DiscoveryResponse)
async def discover_leads(request: DiscoveryRequest) -> DiscoveryResponse:
    """Discover B2B leads, detect buying signals, score, and draft outreach."""
    agent = LeadResearchAgent()
    response = await agent.run_discovery(request)
    repo = get_lead_repository()
    repo.save_discovery(request, response)
    return response


@router.get("", response_model=List[LeadRecord])
async def list_leads(limit: int = 50) -> List[LeadRecord]:
    """List previously researched leads sorted by score."""
    repo = get_lead_repository()
    return repo.list_leads(limit=max(1, min(limit, 200)))


@router.get("/export/csv")
async def export_leads_csv(limit: int = 100) -> Response:
    """Download researched leads with scores, signals, and source links as CSV."""
    repo = get_lead_repository()
    leads = repo.list_leads(limit=max(1, min(limit, 500)))
    csv_content = leads_to_csv(leads)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="leadora_leads.csv"'},
    )


@router.get("/{lead_id}", response_model=LeadRecord)
async def get_lead_detail(lead_id: str) -> LeadRecord:
    """Fetch full research evidence, score breakdown, and outreach for one lead."""
    repo = get_lead_repository()
    lead = repo.get_lead(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead
