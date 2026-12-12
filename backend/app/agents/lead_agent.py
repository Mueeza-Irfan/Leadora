import asyncio
import json
import re
import uuid
from typing import Any, Dict, List, Optional

from app.core.config import Settings, get_settings
from app.schemas.lead import (
    DiscoveryRequest,
    DiscoveryResponse,
    LeadRecord,
)
from app.services.llm.analyzer import LeadAnalyzer
from app.services.olostep.budget import CreditBudgetExceeded
from app.services.olostep.cache import normalize_url
from app.services.olostep.client import OlostepClient, select_high_signal_urls


def _parse_discovered_companies(
    answer_payload: Dict[str, Any],
    fallback_location: str,
) -> List[Dict[str, str]]:
    """Extract normalized candidate company dicts from Olostep /v1/answers output."""
    result = answer_payload.get("result", answer_payload)
    raw_json = result.get("json_content") or result.get("json") or result.get("answer")

    parsed_obj: Any = None
    if isinstance(raw_json, dict):
        parsed_obj = raw_json
    elif isinstance(raw_json, list):
        parsed_obj = {"companies": raw_json}
    elif isinstance(raw_json, str):
        match = re.search(r"\{.*\}", raw_json, re.DOTALL)
        candidate = match.group(0) if match else raw_json
        try:
            parsed_obj = json.loads(candidate)
        except json.JSONDecodeError:
            parsed_obj = {}

    companies = (parsed_obj or {}).get("companies", []) if isinstance(parsed_obj, dict) else []
    cleaned: List[Dict[str, str]] = []
    seen_hosts = set()
    for item in companies:
        if not isinstance(item, dict):
            continue
        website = str(item.get("website") or "").strip()
        name = str(item.get("company_name") or item.get("name") or "").strip()
        if not website or not name:
            continue
        norm = normalize_url(website)
        if norm in seen_hosts:
            continue
        seen_hosts.add(norm)
        cleaned.append(
            {
                "company_name": name,
                "website": norm,
                "description": str(item.get("description") or "").strip(),
                "location": str(item.get("location") or fallback_location).strip(),
            }
        )
    return cleaned


class LeadResearchAgent:
    """Credit-conscious B2B lead discovery, research, scoring, and outreach pipeline."""

    def __init__(
        self,
        settings: Optional[Settings] = None,
        olostep: Optional[OlostepClient] = None,
        analyzer: Optional[LeadAnalyzer] = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.olostep = olostep or OlostepClient(settings=self.settings)
        self.analyzer = analyzer or LeadAnalyzer(settings=self.settings)

    async def run_discovery(self, request: DiscoveryRequest) -> DiscoveryResponse:
        """Discover, research, score, and draft outreach for matching B2B companies."""
        run_id = str(uuid.uuid4())
        task_prompt = (
            f"Find {request.target_count} real B2B companies in the '{request.industry}' industry "
            f"located in '{request.location}' that fit this Ideal Customer Profile: {request.icp_description}. "
            "Return JSON with key `companies`, each item containing `company_name`, `website`, "
            "`description`, `location`, and `initial_reason`."
        )
        json_schema = {
            "companies": [
                {
                    "company_name": "string",
                    "website": "https://...",
                    "description": "string",
                    "location": "string",
                    "initial_reason": "string",
                }
            ]
        }

        answer_data = await self.olostep.answer(task=task_prompt, json_format=json_schema)
        candidates = _parse_discovered_companies(answer_data, request.location)[
            : request.target_count
        ]

        async def _safe_research(idx: int, company: Dict[str, str]) -> Optional[LeadRecord]:
            try:
                return await self._research_single_company(
                    company=company,
                    request=request,
                    allow_crawl=request.deep_research and idx < 2,
                )
            except CreditBudgetExceeded:
                return None
            except Exception:
                return None

        results = await asyncio.gather(
            *(_safe_research(idx, company) for idx, company in enumerate(candidates))
        )
        leads: List[LeadRecord] = [lead for lead in results if lead is not None]

        leads.sort(
            key=lambda item: item.score.total_score if item.score else 0,
            reverse=True,
        )
        return DiscoveryResponse(
            run_id=run_id,
            industry=request.industry,
            location=request.location,
            leads=leads,
            credit_usage=self.olostep.tracker.summary(),
            mock_mode=self.settings.OLOSTEP_MOCK_MODE,
        )

    async def _research_single_company(
        self,
        company: Dict[str, str],
        request: DiscoveryRequest,
        allow_crawl: bool,
    ) -> LeadRecord:
        website = company["website"]
        pages: List[Dict[str, str]] = []

        if allow_crawl:
            crawled = await self.olostep.crawl(
                start_url=website,
                max_pages=self.settings.OLOSTEP_MAX_CRAWL_PAGES,
            )
            for p in crawled:
                pages.append(
                    {
                        "url": str(p.get("url") or website),
                        "markdown": str(p.get("markdown_content") or p.get("markdown") or ""),
                    }
                )
        else:
            try:
                mapped_urls = await self.olostep.map_site(
                    url=website,
                    search_query="careers hiring blog news product pricing about",
                    top_n=15,
                )
                target_urls = select_high_signal_urls(
                    urls=mapped_urls,
                    base_url=website,
                    max_urls=self.settings.OLOSTEP_MAX_SCRAPES_PER_COMPANY,
                )
            except Exception:
                target_urls = [website]

            for target_url in target_urls:
                try:
                    scraped = await self.olostep.scrape(url_to_scrape=target_url)
                    pages.append(
                        {
                            "url": scraped["url"],
                            "markdown": scraped["markdown"],
                        }
                    )
                except Exception:
                    continue

            if not pages:
                pages.append(
                    {
                        "url": website,
                        "markdown": f"# {company['company_name']}\n{company['description']}",
                    }
                )

        signals, score, outreach = await self.analyzer.analyze_company(
            company_name=company["company_name"],
            website=website,
            description=company["description"],
            pages=pages,
            request=request,
        )

        source_urls = list(dict.fromkeys([p["url"] for p in pages if p.get("url")]))
        return LeadRecord(
            id=str(uuid.uuid4()),
            company_name=company["company_name"],
            website=website,
            industry=request.industry,
            location=company["location"],
            description=company["description"],
            signals=signals,
            score=score,
            outreach=outreach,
            source_urls=source_urls,
        )
