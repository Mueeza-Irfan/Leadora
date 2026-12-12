import json
import re
from typing import Any, Dict, List, Optional, Tuple

import httpx

from app.core.config import Settings, get_settings
from app.schemas.lead import (
    BuyingSignal,
    DiscoveryRequest,
    OutreachDraft,
    ScoreBreakdown,
    SignalCategory,
)


SIGNAL_RULES: List[Tuple[SignalCategory, str, Tuple[str, ...]]] = [
    (
        SignalCategory.HIRING,
        "Active Hiring & Team Growth",
        ("hiring", "careers", "open roles", "account executive", "engineer", "join our team", "recruiting"),
    ),
    (
        SignalCategory.EXPANSION,
        "Market or Office Expansion",
        ("expansion", "new office", "regional hub", "multi-region", "expanding", "global", "new market"),
    ),
    (
        SignalCategory.PRODUCT_LAUNCH,
        "New Product or Feature Launch",
        ("launched", "product launch", "next-generation", "new release", "changelog", "introducing", "rolling out"),
    ),
    (
        SignalCategory.TECH_ADOPTION,
        "Technology & API Adoption",
        ("api", "snowflake", "integration", "connector", "cloud", "ai workflow", "automation", "migrating"),
    ),
    (
        SignalCategory.FUNDING,
        "Recent Funding Milestone",
        ("series a", "series b", "seed round", "raised", "funding", "backed by", "investors"),
    ),
]


def _extract_snippet(text: str, keyword: str, max_len: int = 180) -> str:
    """Return a clean sentence or excerpt containing the matched keyword."""
    if not text:
        return ""
    for line in re.split(r"(?<=[.!?])\s+|\n+", text):
        cleaned = line.strip(" #-*")
        if keyword in cleaned.lower() and len(cleaned) > 15:
            return cleaned[:max_len].strip()
    return text.strip()[:max_len]


class LeadAnalyzer:
    """Detects buying signals, computes explainable scores, and drafts outreach."""

    def __init__(self, settings: Optional[Settings] = None) -> None:
        self.settings = settings or get_settings()

    async def analyze_company(
        self,
        company_name: str,
        website: str,
        description: str,
        pages: List[Dict[str, str]],
        request: DiscoveryRequest,
    ) -> Tuple[List[BuyingSignal], ScoreBreakdown, OutreachDraft]:
        """Analyze scraped pages via LLM if configured, else deterministic heuristic."""
        if self.settings.LLM_API_KEY and not self.settings.OLOSTEP_MOCK_MODE:
            try:
                return await self._analyze_with_llm(
                    company_name=company_name,
                    website=website,
                    description=description,
                    pages=pages,
                    request=request,
                )
            except Exception:
                # Fall back cleanly so a transient LLM failure never drops researched leads.
                pass

        return self._analyze_heuristic(
            company_name=company_name,
            website=website,
            description=description,
            pages=pages,
            request=request,
        )

    async def _analyze_with_llm(
        self,
        company_name: str,
        website: str,
        description: str,
        pages: List[Dict[str, str]],
        request: DiscoveryRequest,
    ) -> Tuple[List[BuyingSignal], ScoreBreakdown, OutreachDraft]:
        evidence_context = "\n\n".join(
            f"URL: {p['url']}\nCONTENT:\n{p['markdown'][:2500]}" for p in pages
        )
        prompt = (
            "You are a B2B revenue researcher. Using ONLY the provided website evidence, return valid JSON with keys: "
            "`signals` (list of {category: one of hiring|expansion|product_launch|tech_adoption|funding|other, "
            "title, summary, confidence: 0..1, source_url, evidence_snippet}), "
            "`score` ({icp_fit: 0..40, signal_strength: 0..40, timing_urgency: 0..20, total_score: 0..100, explanation}), "
            "and `outreach` ({subject, body, personalization_points: list[str]}).\n\n"
            f"Target Industry: {request.industry}\n"
            f"Target Location: {request.location}\n"
            f"ICP: {request.icp_description}\n"
            f"Our Product: {request.seller_offering or request.icp_description}\n"
            f"Company: {company_name} ({website})\n"
            f"Summary: {description}\n\n"
            f"Website Evidence:\n{evidence_context}"
        )

        url = f"{self.settings.LLM_BASE_URL.rstrip('/')}/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.settings.LLM_API_KEY}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.settings.LLM_MODEL,
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "Respond strictly with valid JSON."},
                {"role": "user", "content": prompt},
            ],
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            resp.raise_for_status()
            content = resp.json()["choices"][0]["message"]["content"]

        parsed = json.loads(content)
        signals = [BuyingSignal(**s) for s in parsed.get("signals", [])]
        raw_score = parsed["score"]
        score = ScoreBreakdown(
            icp_fit=int(raw_score["icp_fit"]),
            signal_strength=int(raw_score["signal_strength"]),
            timing_urgency=int(raw_score["timing_urgency"]),
            total_score=int(raw_score["total_score"]),
            explanation=str(raw_score["explanation"]),
        )
        outreach = OutreachDraft(**parsed["outreach"])
        return signals, score, outreach

    def _analyze_heuristic(
        self,
        company_name: str,
        website: str,
        description: str,
        pages: List[Dict[str, str]],
        request: DiscoveryRequest,
    ) -> Tuple[List[BuyingSignal], ScoreBreakdown, OutreachDraft]:
        signals: List[BuyingSignal] = []
        seen_categories = set()

        for page in pages:
            page_url = page.get("url", website)
            markdown = page.get("markdown", "")
            lower = markdown.lower()
            for category, title, keywords in SIGNAL_RULES:
                if category in seen_categories:
                    continue
                for kw in keywords:
                    if kw in lower:
                        snippet = _extract_snippet(markdown, kw)
                        signals.append(
                            BuyingSignal(
                                category=category,
                                title=title,
                                summary=f"Detected '{kw}' indicator on {page_url}.",
                                confidence=0.82 if len(snippet) > 40 else 0.68,
                                source_url=page_url,
                                evidence_snippet=snippet,
                            )
                        )
                        seen_categories.add(category)
                        break

        icp_tokens = {
            t.strip(".,").lower()
            for t in f"{request.industry} {request.icp_description}".split()
            if len(t) > 3
        }
        combined_text = f"{description} " + " ".join(p.get("markdown", "") for p in pages)
        combined_lower = combined_text.lower()
        overlap = sum(1 for tok in icp_tokens if tok in combined_lower)
        icp_fit = min(40, 22 + overlap * 3)
        signal_strength = min(40, len(signals) * 11)
        timing_urgency = min(20, 8 + len(signals) * 4) if signals else 5
        total_score = min(100, icp_fit + signal_strength + timing_urgency)

        signal_names = ", ".join(s.title for s in signals) if signals else "Baseline ICP match"
        explanation = (
            f"ICP fit {icp_fit}/40 for {request.industry}; "
            f"detected {len(signals)} buying signal(s) ({signal_names}) totaling {signal_strength}/40; "
            f"timing urgency {timing_urgency}/20."
        )

        lead_signal = signals[0] if signals else None
        hook = (
            f"Noticed on your site ({lead_signal.source_url}) that {company_name} is showing "
            f"{lead_signal.title.lower()} — \"{lead_signal.evidence_snippet}\""
            if lead_signal
            else f"Came across {company_name} while researching {request.industry} teams in {request.location}."
        )
        offering = request.seller_offering.strip() or request.icp_description.strip()
        personalization = [s.title for s in signals[:3]] or [f"{request.industry} focus"]

        outreach = OutreachDraft(
            subject=f"Quick idea for {company_name}'s growth in {request.location}",
            body=(
                f"Hi {company_name} team,\n\n"
                f"{hook}\n\n"
                f"Teams at this stage often look to accelerate results around: {offering}. "
                f"Would you be open to a quick 10-minute chat this week to share how we can help?\n\n"
                f"Best,\nLeadora Team"
            ),
            personalization_points=personalization,
        )
        score = ScoreBreakdown(
            icp_fit=icp_fit,
            signal_strength=signal_strength,
            timing_urgency=timing_urgency,
            total_score=total_score,
            explanation=explanation,
        )
        return signals, score, outreach

    async def regenerate_outreach(
        self,
        company_name: str,
        industry: str,
        location: str,
        employee_range: str,
        signals_summary: str,
        tone: str = "consultative",
        custom_note: Optional[str] = None,
    ) -> Dict[str, str]:
        """Regenerate a tailored outreach email for a specific tone and optional note."""
        normalized_tone = tone if tone in {"consultative", "direct", "executive"} else "consultative"

        if self.settings.LLM_API_KEY and not self.settings.OLOSTEP_MOCK_MODE:
            try:
                prompt = (
                    "Write a concise B2B cold outreach email in JSON with keys `subject` and `body`.\n"
                    f"Tone: {normalized_tone}\n"
                    f"Company: {company_name} ({industry}, {location}, {employee_range} employees)\n"
                    f"Verified Buying Signals: {signals_summary}\n"
                    f"Custom Note to Include: {custom_note or 'None'}\n"
                    "Keep it grounded in the verified signals, specific, and under 130 words."
                )
                url = f"{self.settings.LLM_BASE_URL.rstrip('/')}/chat/completions"
                headers = {
                    "Authorization": f"Bearer {self.settings.LLM_API_KEY}",
                    "Content-Type": "application/json",
                }
                payload = {
                    "model": self.settings.LLM_MODEL,
                    "temperature": 0.4,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": "Respond strictly with valid JSON."},
                        {"role": "user", "content": prompt},
                    ],
                }
                async with httpx.AsyncClient(timeout=25.0) as client:
                    resp = await client.post(url, headers=headers, json=payload)
                    resp.raise_for_status()
                    content = resp.json()["choices"][0]["message"]["content"]
                parsed = json.loads(content)
                return {
                    "subject": str(parsed["subject"]),
                    "body": str(parsed["body"]),
                    "tone": normalized_tone,
                }
            except Exception:
                pass

        note_block = f"\nP.S. {custom_note.strip()}\n" if custom_note and custom_note.strip() else ""
        top_signal = signals_summary or "recent growth momentum"

        if normalized_tone == "direct":
            return {
                "tone": normalized_tone,
                "subject": f"Quick question about {company_name} ({top_signal[:48]})",
                "body": (
                    f"Hi there,\n\n"
                    f"Saw {company_name} is showing strong momentum around {top_signal}. "
                    f"We help {industry} teams convert verified buying signals into qualified pipeline without manual research.\n\n"
                    f"Worth a 10-minute look this week?\n{note_block}\nBest,\nLeadora Team"
                ),
            }

        if normalized_tone == "executive":
            return {
                "tone": normalized_tone,
                "subject": f"{company_name} GTM efficiency + {top_signal[:42]}",
                "body": (
                    f"Hi Leadership Team,\n\n"
                    f"Following {company_name}'s {top_signal}, scaling outbound pipeline efficiently is usually top of mind.\n\n"
                    f"Leadora pairs live web verification with explainable intent scoring so your team focuses only on high-fit accounts.\n"
                    f"{note_block}\nOpen to a brief executive overview?\n\nBest,\nLeadora Team"
                ),
            }

        return {
            "tone": normalized_tone,
            "subject": f"Researching {industry} teams like {company_name}",
            "body": (
                f"Hi {company_name} team,\n\n"
                f"Noticed your team's momentum around {top_signal} in {location}. "
                f"At {employee_range} employees, keeping outbound grounded in live company research makes all the difference.\n\n"
                f"Would you be open to a quick walkthrough of how we automate this?\n{note_block}\nBest,\nLeadora Team"
            ),
        }
