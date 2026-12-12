import csv
import io
from typing import Iterable

from app.schemas.lead import LeadRecord


CSV_HEADERS = [
    "company_name",
    "website",
    "industry",
    "location",
    "total_score",
    "icp_fit",
    "signal_strength",
    "timing_urgency",
    "score_explanation",
    "buying_signals",
    "source_urls",
    "outreach_subject",
    "outreach_body",
]


def leads_to_csv(leads: Iterable[LeadRecord]) -> str:
    """Serialize researched leads with scores, signals, sources, and outreach to CSV."""
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(CSV_HEADERS)

    for lead in leads:
        signals_summary = " | ".join(
            f"[{s.category.value}] {s.title}: {s.evidence_snippet or s.summary}"
            for s in lead.signals
        )
        sources = " | ".join(lead.source_urls)
        writer.writerow(
            [
                lead.company_name,
                lead.website,
                lead.industry,
                lead.location,
                lead.score.total_score if lead.score else 0,
                lead.score.icp_fit if lead.score else 0,
                lead.score.signal_strength if lead.score else 0,
                lead.score.timing_urgency if lead.score else 0,
                lead.score.explanation if lead.score else "",
                signals_summary,
                sources,
                lead.outreach.subject if lead.outreach else "",
                lead.outreach.body if lead.outreach else "",
            ]
        )

    return buffer.getvalue()
