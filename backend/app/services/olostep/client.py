import asyncio
import json
from typing import Any, Dict, List, Optional, Sequence
from urllib.parse import urlparse

import httpx

from app.core.config import BACKEND_DIR, Settings, get_settings
from app.services.olostep.budget import CreditTracker
from app.services.olostep.cache import OlostepCache, normalize_url


HIGH_SIGNAL_KEYWORDS: Dict[str, int] = {
    "career": 10,
    "jobs": 10,
    "hiring": 10,
    "news": 8,
    "press": 8,
    "blog": 7,
    "changelog": 7,
    "release": 7,
    "pricing": 6,
    "product": 5,
    "platform": 5,
    "integration": 5,
    "about": 4,
    "company": 4,
}


def select_high_signal_urls(
    urls: Sequence[str],
    base_url: str,
    max_urls: int = 3,
) -> List[str]:
    """Pick the most signal-rich URLs from a site map to avoid expensive crawls."""
    base_norm = normalize_url(base_url)
    base_host = urlparse(base_norm).netloc
    scored: List[tuple[int, str]] = []
    seen = set()

    for raw in urls:
        norm = normalize_url(raw)
        if norm in seen:
            continue
        seen.add(norm)
        parsed = urlparse(norm)
        if base_host and parsed.netloc and parsed.netloc != base_host:
            continue

        path_lower = parsed.path.lower()
        score = 1 if norm == base_norm else 0
        for keyword, weight in HIGH_SIGNAL_KEYWORDS.items():
            if keyword in path_lower:
                score += weight
        if score > 0:
            scored.append((score, norm))

    scored.sort(key=lambda item: (-item[0], len(item[1])))
    selected = [u for _, u in scored[:max_urls]]
    if base_norm not in selected and len(selected) < max_urls:
        selected.insert(0, base_norm)
    return selected[:max_urls]


class OlostepClient:
    """Credit-safe async client for Olostep Answers, Maps, Scrapes, and Crawls."""

    def __init__(
        self,
        settings: Optional[Settings] = None,
        tracker: Optional[CreditTracker] = None,
        cache: Optional[OlostepCache] = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.tracker = tracker or CreditTracker(self.settings.OLOSTEP_MAX_CREDITS_PER_RUN)
        self.cache = cache or OlostepCache(
            db_path=BACKEND_DIR / ".cache" / "olostep_cache.db",
            ttl_hours=self.settings.OLOSTEP_CACHE_TTL_HOURS,
        )

    def _headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"Bearer {self.settings.OLOSTEP_API_KEY}",
            "Content-Type": "application/json",
        }

    async def _post(self, path: str, body: Dict[str, Any]) -> Dict[str, Any]:
        if not self.settings.OLOSTEP_API_KEY:
            raise ValueError(
                "OLOSTEP_API_KEY is missing. Set it in .env or enable OLOSTEP_MOCK_MODE=true."
            )
        url = f"{self.settings.OLOSTEP_BASE_URL.rstrip('/')}/{path.lstrip('/')}"
        async with httpx.AsyncClient(timeout=self.settings.OLOSTEP_TIMEOUT_SECONDS) as client:
            response = await client.post(url, headers=self._headers(), json=body)
            response.raise_for_status()
            return response.json()

    async def _get(self, path: str) -> Dict[str, Any]:
        url = f"{self.settings.OLOSTEP_BASE_URL.rstrip('/')}/{path.lstrip('/')}"
        async with httpx.AsyncClient(timeout=self.settings.OLOSTEP_TIMEOUT_SECONDS) as client:
            response = await client.get(url, headers=self._headers())
            response.raise_for_status()
            return response.json()

    async def _execute_with_cache(
        self,
        endpoint: str,
        cache_params: Dict[str, Any],
        request_body: Dict[str, Any],
        mock_factory: Any,
        credit_units: int = 1,
    ) -> Dict[str, Any]:
        key = self.cache.build_key(endpoint, cache_params)
        cached = self.cache.get(key)
        if cached is not None:
            self.tracker.record_cache_hit()
            return cached

        if self.settings.OLOSTEP_MOCK_MODE:
            data = mock_factory()
            self.tracker.record_cache_hit()
            return data

        self.tracker.check_and_reserve(endpoint, units=credit_units)
        data = await self._post(endpoint, request_body)
        self.cache.set(key, endpoint, data)
        return data

    async def answer(
        self,
        task: str,
        json_format: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """Run Olostep /v1/answers to discover companies or answer research prompts."""
        body: Dict[str, Any] = {"task": task}
        if json_format is not None:
            body["json_format"] = json_format

        return await self._execute_with_cache(
            endpoint="answers",
            cache_params={"task": task.strip(), "json_format": json_format},
            request_body=body,
            mock_factory=lambda: self._mock_answer(task),
        )

    async def map_site(
        self,
        url: str,
        search_query: Optional[str] = None,
        top_n: int = 15,
    ) -> List[str]:
        """Run Olostep /v1/maps to discover URLs on a company domain (~1 credit)."""
        norm_url = normalize_url(url)
        body: Dict[str, Any] = {"url": norm_url, "top_n": top_n}
        if search_query:
            body["search_query"] = search_query

        data = await self._execute_with_cache(
            endpoint="maps",
            cache_params={"url": norm_url, "search_query": search_query, "top_n": top_n},
            request_body=body,
            mock_factory=lambda: self._mock_map(norm_url),
        )
        urls = data.get("urls") or data.get("links") or []
        return [str(u) for u in urls]

    async def scrape(
        self,
        url_to_scrape: str,
        formats: Sequence[str] = ("markdown",),
    ) -> Dict[str, Any]:
        """Run Olostep /v1/scrapes to extract clean Markdown/content (~1 credit)."""
        norm_url = normalize_url(url_to_scrape)
        fmt_list = list(formats)
        body = {"url_to_scrape": norm_url, "formats": fmt_list}

        data = await self._execute_with_cache(
            endpoint="scrapes",
            cache_params={"url": norm_url, "formats": sorted(fmt_list)},
            request_body=body,
            mock_factory=lambda: self._mock_scrape(norm_url),
        )
        result = data.get("result", data)
        return {
            "url": norm_url,
            "markdown": result.get("markdown_content") or result.get("markdown") or "",
            "raw": data,
        }

    async def crawl(
        self,
        start_url: str,
        max_pages: int = 3,
        include_urls: Optional[List[str]] = None,
        exclude_urls: Optional[List[str]] = None,
    ) -> List[Dict[str, Any]]:
        """Run a strictly capped Olostep /v1/crawls job for deeper multi-page research."""
        norm_url = normalize_url(start_url)
        capped_pages = max(1, min(max_pages, self.settings.OLOSTEP_MAX_CRAWL_PAGES))
        body: Dict[str, Any] = {
            "start_url": norm_url,
            "max_pages": capped_pages,
        }
        if include_urls:
            body["include_urls"] = include_urls
        if exclude_urls:
            body["exclude_urls"] = exclude_urls

        key = self.cache.build_key(
            "crawls",
            {"start_url": norm_url, "max_pages": capped_pages, "include": include_urls},
        )
        cached = self.cache.get(key)
        if cached is not None:
            self.tracker.record_cache_hit()
            return cached.get("pages", [])

        if self.settings.OLOSTEP_MOCK_MODE:
            self.tracker.record_cache_hit()
            return self._mock_crawl(norm_url, capped_pages)

        self.tracker.check_and_reserve("crawls", units=capped_pages)
        data = await self._post("crawls", body)

        pages = data.get("pages")
        crawl_id = data.get("id")
        if pages is None and crawl_id:
            pages = await self._poll_crawl_pages(crawl_id)

        result_pages = pages or []
        self.cache.set(key, "crawls", {"pages": result_pages})
        return result_pages

    async def _poll_crawl_pages(
        self, crawl_id: str, max_attempts: int = 12, delay_seconds: float = 2.0
    ) -> List[Dict[str, Any]]:
        for _ in range(max_attempts):
            status_data = await self._get(f"crawls/{crawl_id}")
            status = str(status_data.get("status", "")).lower()
            if status in {"completed", "done", "finished"}:
                pages_data = await self._get(f"crawls/{crawl_id}/pages")
                return pages_data.get("pages") or pages_data.get("results") or []
            if status in {"failed", "error", "cancelled"}:
                return []
            await asyncio.sleep(delay_seconds)
        return []

    @staticmethod
    def _mock_answer(task: str) -> Dict[str, Any]:
        companies = [
            {
                "company_name": "MetricPulse",
                "website": "https://metricpulse.io",
                "description": "B2B revenue analytics platform helping RevOps teams automate pipeline forecasting.",
                "location": "Austin, TX",
                "initial_reason": "Hiring Senior Data Engineers and launching AI forecasting suite.",
            },
            {
                "company_name": "ShipGrid Logistics",
                "website": "https://shipgrid.com",
                "description": "Cloud supply-chain visibility SaaS for mid-market distributors.",
                "location": "Chicago, IL",
                "initial_reason": "Expanded into 3 new regional hubs and adopted Snowflake.",
            },
            {
                "company_name": "CartFlow AI",
                "website": "https://cartflow.ai",
                "description": "Checkout conversion and retention software for B2B ecommerce brands.",
                "location": "New York, NY",
                "initial_reason": "Announced Series A funding and hiring growth marketing leads.",
            },
            {
                "company_name": "StackLedger",
                "website": "https://stackledger.dev",
                "description": "Automated SaaS spend & vendor compliance platform for finance teams.",
                "location": "San Francisco, CA",
                "initial_reason": "Launched SOC2 automation integration and hiring SDRs.",
            },
            {
                "company_name": "FieldSync Ops",
                "website": "https://fieldsync.co",
                "description": "Workforce scheduling and field service automation software.",
                "location": "Denver, CO",
                "initial_reason": "Rolling out enterprise API and migrating to multi-region cloud.",
            },
        ]
        return {
            "result": {
                "json_content": json.dumps({"companies": companies}),
                "sources": [c["website"] for c in companies],
            },
            "mock_task": task,
        }

    @staticmethod
    def _mock_map(norm_url: str) -> Dict[str, Any]:
        return {
            "urls": [
                norm_url,
                f"{norm_url}/about",
                f"{norm_url}/careers",
                f"{norm_url}/blog/q4-product-launch",
                f"{norm_url}/pricing",
            ]
        }

    @staticmethod
    def _mock_scrape(norm_url: str) -> Dict[str, Any]:
        if "/careers" in norm_url:
            md = (
                "# Careers\n"
                "We are rapidly scaling our engineering and go-to-market teams. "
                "Open roles: Senior Backend Engineer (Python/FastAPI), Enterprise Account Executive, "
                "and Solutions Architect to support our enterprise expansion."
            )
        elif "/blog" in norm_url:
            md = (
                "# Product & Expansion Update\n"
                "Today we launched our next-generation AI automation workflow and opened a new regional office. "
                "Customers migrating from legacy tools are integrating our REST API and Snowflake connector."
            )
        else:
            md = (
                "# Company Overview\n"
                "We build modern B2B cloud software used by fast-growing operations and revenue teams. "
                "Trusted by 400+ mid-market businesses."
            )
        return {"result": {"markdown_content": md}}

    def _mock_crawl(self, norm_url: str, max_pages: int) -> List[Dict[str, Any]]:
        urls = [norm_url, f"{norm_url}/careers", f"{norm_url}/blog/q4-product-launch"][:max_pages]
        return [
            {"url": u, "markdown_content": self._mock_scrape(u)["result"]["markdown_content"]}
            for u in urls
        ]
