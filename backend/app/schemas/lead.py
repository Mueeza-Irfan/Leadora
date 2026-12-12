from datetime import datetime, timezone
from enum import Enum
from typing import List, Optional

from pydantic import BaseModel, Field


class SignalCategory(str, Enum):
    HIRING = "hiring"
    EXPANSION = "expansion"
    PRODUCT_LAUNCH = "product_launch"
    TECH_ADOPTION = "tech_adoption"
    FUNDING = "funding"
    OTHER = "other"


class DiscoveryRequest(BaseModel):
    """Input criteria for discovering and scoring B2B leads."""

    industry: str = Field(..., min_length=2, description="Target industry, e.g. B2B SaaS")
    location: str = Field(..., min_length=2, description="Target city, region, or country")
    icp_description: str = Field(
        ...,
        min_length=5,
        description="Ideal Customer Profile & what your product/service solves",
    )
    seller_offering: str = Field(
        default="",
        description="Optional short description of your product for outreach personalization",
    )
    target_count: int = Field(
        default=5,
        ge=1,
        le=15,
        description="Number of companies to discover (kept small to conserve Olostep credits)",
    )
    deep_research: bool = Field(
        default=False,
        description="Enable limited multi-page crawl for top leads (uses more credits)",
    )


class BuyingSignal(BaseModel):
    """Detected buying-intent signal backed by website evidence."""

    category: SignalCategory
    title: str
    summary: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    source_url: str
    evidence_snippet: str = ""


class ScoreBreakdown(BaseModel):
    """Explainable lead score breakdown (0-100)."""

    icp_fit: int = Field(..., ge=0, le=40)
    signal_strength: int = Field(..., ge=0, le=40)
    timing_urgency: int = Field(..., ge=0, le=20)
    total_score: int = Field(..., ge=0, le=100)
    explanation: str


class OutreachDraft(BaseModel):
    """Personalized cold email generated from company research."""

    subject: str
    body: str
    personalization_points: List[str] = Field(default_factory=list)


class LeadRecord(BaseModel):
    """Full researched, scored, and outreach-ready B2B lead."""

    id: Optional[str] = None
    company_name: str
    website: str
    industry: str
    location: str
    description: str = ""
    signals: List[BuyingSignal] = Field(default_factory=list)
    score: Optional[ScoreBreakdown] = None
    outreach: Optional[OutreachDraft] = None
    source_urls: List[str] = Field(default_factory=list)
    researched_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CreditUsage(BaseModel):
    """Tracks Olostep credit consumption and cache savings for a run."""

    estimated_credits_used: int = 0
    cache_hits: int = 0
    live_requests: int = 0
    budget_limit: int = 25
    remaining_run_budget: int = 25


class DiscoveryResponse(BaseModel):
    """Response returned after running the B2B lead discovery & intent pipeline."""

    run_id: str
    industry: str
    location: str
    leads: List[LeadRecord] = Field(default_factory=list)
    credit_usage: CreditUsage
    mock_mode: bool = False


class FrontendBuyingSignal(BaseModel):
    """Buying signal formatted for frontend Lead types."""

    id: str
    category: str
    title: str
    detail: str
    confidence: int = Field(..., ge=0, le=100)
    sourceUrl: str
    sourceMethod: str
    detectedAt: str


class FrontendEvidenceItem(BaseModel):
    """Website evidence item formatted for frontend EvidencePanel."""

    id: str
    url: str
    pageTitle: str
    snippet: str
    method: str
    extractedAt: str


class FrontendScoreFactor(BaseModel):
    """Explainable score factor formatted for frontend LeadCard."""

    label: str
    points: int
    maxPoints: int
    reason: str


class FrontendOutreachEmail(BaseModel):
    """Outreach email draft formatted for frontend."""

    subject: str
    body: str
    tone: str = "consultative"


class FrontendLead(BaseModel):
    """Lead object matching frontend/lib/types.ts."""

    id: str
    companyName: str
    domain: str
    contactEmail: Optional[str] = None
    industry: str
    location: str
    employeeRange: str
    description: str
    score: int = Field(..., ge=0, le=100)
    matchSummary: str
    scoreBreakdown: List[FrontendScoreFactor] = Field(default_factory=list)
    signals: List[FrontendBuyingSignal] = Field(default_factory=list)
    evidence: List[FrontendEvidenceItem] = Field(default_factory=list)
    outreach: FrontendOutreachEmail
    status: str = "new"


class FrontendDiscoveryQuery(BaseModel):
    """Discovery request payload sent by frontend/lib/api.ts."""

    industry: str = ""
    location: str = ""
    icpDescription: str = ""
    signalFocus: List[str] = Field(default_factory=list)
    maxLeads: int = Field(default=5, ge=1, le=15)


class FrontendAgentTraceStep(BaseModel):
    """Agent execution trace step for frontend AgentTracePanel."""

    id: str
    stage: str
    method: str
    endpoint: str
    detail: str
    latencyMs: int
    status: str = "completed"


class FrontendDiscoveryResponse(BaseModel):
    """Discovery response expected by frontend/lib/api.ts."""

    leads: List[FrontendLead] = Field(default_factory=list)
    trace: List[FrontendAgentTraceStep] = Field(default_factory=list)


class FrontendOutreachRequest(BaseModel):
    """Outreach regeneration request sent by frontend/lib/api.ts."""

    tone: str = "consultative"
    customNote: Optional[str] = None
    lead: FrontendLead
