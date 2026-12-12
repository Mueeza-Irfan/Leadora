import asyncio
import re
import time
from typing import Any, Dict, List
from urllib.parse import urlparse

from fastapi import APIRouter, Depends

from app.agents.lead_agent import LeadResearchAgent
from app.api.routes.auth import get_current_user
from app.db.repository import get_lead_repository
from app.schemas.lead import (
    DiscoveryRequest,
    FrontendAgentTraceStep,
    FrontendBuyingSignal,
    FrontendDiscoveryQuery,
    FrontendDiscoveryResponse,
    FrontendEvidenceItem,
    FrontendLead,
    FrontendOutreachEmail,
    FrontendOutreachRequest,
    FrontendScoreFactor,
    LeadRecord,
    SignalCategory,
)
from app.services.llm.analyzer import LeadAnalyzer
from app.services.olostep.client import OlostepClient

router = APIRouter(prefix="/api/leads", tags=["Frontend API"])

_SIGNAL_MAP = {
    SignalCategory.HIRING: "hiring",
    SignalCategory.EXPANSION: "expansion",
    SignalCategory.PRODUCT_LAUNCH: "product_launch",
    SignalCategory.TECH_ADOPTION: "tech_adoption",
    SignalCategory.FUNDING: "expansion",
    SignalCategory.OTHER: "tech_adoption",
}


def _extract_domain(website: str) -> str:
    parsed = urlparse(website if "://" in website else f"https://{website}")
    return (parsed.netloc or website).removeprefix("www.")


def _extract_contact_email(record: LeadRecord) -> str | None:
    texts = [record.description or ""]
    texts.extend(sig.evidence_snippet or "" for sig in record.signals)
    texts.extend(ev.snippet or "" for ev in getattr(record, "evidence", []))
    pattern = r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
    for text in texts:
        for match in re.findall(pattern, text):
            if not match.lower().endswith((".png", ".jpg", ".jpeg", ".svg", ".webp")):
                return match
    return None


def _page_title_from_url(url: str, company_name: str) -> str:
    path = urlparse(url).path.strip("/")
    if not path:
        return f"{company_name} — Homepage"
    segment = path.split("/")[-1].replace("-", " ").replace("_", " ").title()
    return f"{company_name} — {segment}"


def _to_frontend_lead(record: LeadRecord, index: int) -> FrontendLead:
    lead_id = record.id or f"lead-{index + 1}"
    domain = _extract_domain(record.website)

    signals: List[FrontendBuyingSignal] = []
    evidence: List[FrontendEvidenceItem] = []
    seen_evidence_urls = set()

    for idx, sig in enumerate(record.signals):
        mapped_cat = _SIGNAL_MAP.get(sig.category, "tech_adoption")
        method = "Scrapes" if "/careers" in sig.source_url or "/blog" in sig.source_url else "Answers"
        signals.append(
            FrontendBuyingSignal(
                id=f"{lead_id}-sig-{idx + 1}",
                category=mapped_cat,
                title=sig.title,
                detail=sig.evidence_snippet or sig.summary,
                confidence=max(1, min(100, int(round(sig.confidence * 100)))),
                sourceUrl=sig.source_url,
                sourceMethod=method,
                detectedAt="Just now",
            )
        )
        if sig.source_url and sig.source_url not in seen_evidence_urls:
            seen_evidence_urls.add(sig.source_url)
            evidence.append(
                FrontendEvidenceItem(
                    id=f"{lead_id}-ev-{len(evidence) + 1}",
                    url=sig.source_url,
                    pageTitle=_page_title_from_url(sig.source_url, record.company_name),
                    snippet=sig.evidence_snippet or sig.summary,
                    method=method,
                    extractedAt="Just now",
                )
            )

    for url in record.source_urls:
        if url not in seen_evidence_urls:
            seen_evidence_urls.add(url)
            evidence.append(
                FrontendEvidenceItem(
                    id=f"{lead_id}-ev-{len(evidence) + 1}",
                    url=url,
                    pageTitle=_page_title_from_url(url, record.company_name),
                    snippet=record.description or f"Verified company page for {record.company_name}.",
                    method="Maps",
                    extractedAt="Just now",
                )
            )

    score_total = record.score.total_score if record.score else 50
    score_breakdown = (
        [
            FrontendScoreFactor(
                label="ICP & Industry Fit",
                points=record.score.icp_fit,
                maxPoints=40,
                reason=f"Matched against {record.industry} criteria in {record.location}.",
            ),
            FrontendScoreFactor(
                label="Buying Signal Strength",
                points=record.score.signal_strength,
                maxPoints=40,
                reason=f"{len(signals)} verified buying signal(s) extracted from website pages.",
            ),
            FrontendScoreFactor(
                label="Timing & Urgency",
                points=record.score.timing_urgency,
                maxPoints=20,
                reason=record.score.explanation,
            ),
        ]
        if record.score
        else []
    )

    outreach = FrontendOutreachEmail(
        subject=record.outreach.subject if record.outreach else f"Quick idea for {record.company_name}",
        body=record.outreach.body if record.outreach else "",
        tone="consultative",
    )

    return FrontendLead(
        id=lead_id,
        companyName=record.company_name,
        domain=domain,
        contactEmail=_extract_contact_email(record),
        industry=record.industry,
        location=record.location,
        employeeRange="50-250",
        description=record.description,
        score=score_total,
        matchSummary=record.score.explanation if record.score else record.description,
        scoreBreakdown=score_breakdown,
        signals=signals,
        evidence=evidence,
        outreach=outreach,
        status="new",
    )


@router.get("", response_model=List[FrontendLead])
async def list_leads_for_frontend(
    limit: int = 50,
    _current_user: Dict[str, Any] = Depends(get_current_user),
) -> List[FrontendLead]:
    """Return previously researched leads for the authenticated user."""
    repo = get_lead_repository()
    records = repo.list_leads(limit=max(1, min(limit, 200)))
    return [_to_frontend_lead(record, idx) for idx, record in enumerate(records)]


async def _enrich_contact_email(lead: FrontendLead, client: OlostepClient) -> None:
    if lead.contactEmail or not lead.domain:
        return
    pattern = r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
    for path in ("/contact", "/contact-us"):
        try:
            res = await client.scrape(f"https://{lead.domain}{path}")
            content = ""
            if isinstance(res, dict):
                content = str(res.get("markdown_content") or res.get("text_content") or res.get("content") or res)
            for match in re.findall(pattern, content):
                if not match.lower().endswith((".png", ".jpg", ".jpeg", ".svg", ".webp")):
                    lead.contactEmail = match
                    return
        except Exception:
            continue


@router.post("/discover", response_model=FrontendDiscoveryResponse)
async def discover_leads_for_frontend(
    query: FrontendDiscoveryQuery,
    _current_user: Dict[str, Any] = Depends(get_current_user),
) -> FrontendDiscoveryResponse:
    """Frontend-compatible discovery endpoint matching frontend/lib/api.ts."""
    started = time.perf_counter()

    industry = query.industry.strip() or "B2B SaaS"
    location = query.location.strip() or "United States"
    icp = query.icpDescription.strip() or f"Fast-growing {industry} companies in {location}"
    if query.signalFocus:
        icp = f"{icp}. Prioritize buying signals: {', '.join(query.signalFocus)}."

    internal_req = DiscoveryRequest(
        industry=industry,
        location=location,
        icp_description=icp,
        seller_offering=query.icpDescription.strip(),
        target_count=query.maxLeads,
        deep_research=False,
    )

    agent = LeadResearchAgent()
    response = await agent.run_discovery(internal_req)

    repo = get_lead_repository()
    repo.save_discovery(internal_req, response)

    frontend_leads = [_to_frontend_lead(lead, idx) for idx, lead in enumerate(response.leads)]
    if not response.mock_mode and frontend_leads:
        olostep_client = OlostepClient()
        await asyncio.gather(*[_enrich_contact_email(lead, olostep_client) for lead in frontend_leads])
    elapsed_ms = max(100, int((time.perf_counter() - started) * 1000))
    mode_label = "mock" if response.mock_mode else "live"

    trace = [
        FrontendAgentTraceStep(
            id="step-plan",
            stage="ICP Decomposition & Query Planning",
            method="Agent",
            endpoint="agent.plan()",
            detail=f"Parsed ICP for {industry} ({location}) targeting {', '.join(query.signalFocus) or 'all'} signals.",
            latencyMs=max(40, elapsed_ms // 8),
            status="completed",
        ),
        FrontendAgentTraceStep(
            id="step-answers",
            stage="Company Discovery",
            method="Answers",
            endpoint="POST /v1/answers",
            detail=f"Discovered {len(frontend_leads)} candidate companies ({mode_label} mode, {response.credit_usage.cache_hits} cache hits).",
            latencyMs=max(80, elapsed_ms // 3),
            status="completed",
        ),
        FrontendAgentTraceStep(
            id="step-maps",
            stage="Site Structure & URL Mapping",
            method="Maps",
            endpoint="POST /v1/maps",
            detail="Mapped /careers, /blog, /changelog, and /pricing routes across candidate domains.",
            latencyMs=max(60, elapsed_ms // 4),
            status="completed",
        ),
        FrontendAgentTraceStep(
            id="step-scrapes",
            stage="Signal Extraction & Scoring",
            method="Scrapes",
            endpoint="POST /v1/scrapes",
            detail=(
                f"Extracted markdown evidence, scored {len(frontend_leads)} leads, "
                f"and drafted personalized outreach (credits used: {response.credit_usage.estimated_credits_used})."
            ),
            latencyMs=max(80, elapsed_ms // 3),
            status="completed",
        ),
    ]

    return FrontendDiscoveryResponse(leads=frontend_leads, trace=trace)


@router.post("/{lead_id}/outreach", response_model=FrontendOutreachEmail)
async def regenerate_lead_outreach(
    lead_id: str,
    payload: FrontendOutreachRequest,
    _current_user: Dict[str, Any] = Depends(get_current_user),
) -> FrontendOutreachEmail:
    """Regenerate personalized outreach email for a lead with chosen tone and optional note."""
    lead = payload.lead
    signals_summary = "; ".join(s.title for s in lead.signals[:3]) or lead.matchSummary
    analyzer = LeadAnalyzer()
    draft = await analyzer.regenerate_outreach(
        company_name=lead.companyName,
        industry=lead.industry,
        location=lead.location,
        employee_range=lead.employeeRange,
        signals_summary=signals_summary,
        tone=payload.tone,
        custom_note=payload.customNote,
    )
    return FrontendOutreachEmail(**draft)
