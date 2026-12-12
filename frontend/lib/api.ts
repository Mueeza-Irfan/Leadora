import { DEMO_LEADS } from "./mockData";
import {
  AgentTraceStep,
  DiscoveryQuery,
  DiscoveryResult,
  Lead,
  OutreachEmail,
  OutreachTone,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${API_BASE_URL}/health`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

export function buildTraceForQuery(
  query: DiscoveryQuery,
  leadCount: number
): AgentTraceStep[] {
  const targetIndustry = query.industry.trim() || "B2B SaaS";
  const targetLocation = query.location.trim() || "Global";

  return [
    {
      id: "step-plan",
      stage: "ICP Decomposition & Query Planning",
      method: "Agent",
      endpoint: "agent.plan()",
      detail: `Parsed ICP for ${targetIndustry} (${targetLocation}) targeting ${query.signalFocus.join(", ") || "all"} signals.`,
      latencyMs: 140,
      status: "completed",
    },
    {
      id: "step-answers",
      stage: "Company Discovery",
      method: "Answers",
      endpoint: "POST /v1/answers",
      detail: `Queried Olostep Answers for active ${targetIndustry} companies matching ICP criteria.`,
      latencyMs: 620,
      status: "completed",
    },
    {
      id: "step-maps",
      stage: "Site Structure & URL Mapping",
      method: "Maps",
      endpoint: "POST /v1/maps",
      detail: `Mapped /careers, /blog, /changelog, and /integrations routes across candidate domains.`,
      latencyMs: 390,
      status: "completed",
    },
    {
      id: "step-scrapes",
      stage: "Signal Extraction",
      method: "Scrapes",
      endpoint: "POST /v1/scrapes",
      detail: `Extracted LLM-ready markdown from high-intent pages and verified source quotes.`,
      latencyMs: 480,
      status: "completed",
    },
    {
      id: "step-crawls",
      stage: "Multi-Page Deep Verification",
      method: "Crawls",
      endpoint: "POST /v1/crawls",
      detail: `Crawled supporting company pages and scored ${leadCount} qualified prospects with outreach drafts.`,
      latencyMs: 530,
      status: "completed",
    },
  ];
}

export async function discoverLeads(
  query: DiscoveryQuery
): Promise<DiscoveryResult> {
  const startedAt = performance.now();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 90000);
    const res = await fetch(`${API_BASE_URL}/api/leads/discover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(query),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const leads: Lead[] = Array.isArray(data) ? data : data.leads ?? [];
      return {
        leads,
        source: "live",
        durationMs: Math.round(performance.now() - startedAt),
        trace: data.trace ?? buildTraceForQuery(query, leads.length),
      };
    }
  } catch {
    // Fall back to demo workspace when FastAPI backend isn't running locally
  }

  await new Promise((resolve) => setTimeout(resolve, 1500));

  const industryLower = query.industry.trim().toLowerCase();
  const locationLower = query.location.trim().toLowerCase();

  let filtered = DEMO_LEADS.filter((lead) => {
    const matchesSignals =
      query.signalFocus.length === 0 ||
      lead.signals.some((sig) => query.signalFocus.includes(sig.category));
    const matchesIndustry =
      !industryLower ||
      lead.industry.toLowerCase().includes(industryLower) ||
      lead.description.toLowerCase().includes(industryLower);
    const matchesLocation =
      !locationLower || lead.location.toLowerCase().includes(locationLower);

    return matchesSignals && (matchesIndustry || matchesLocation);
  });

  if (filtered.length === 0) {
    filtered = DEMO_LEADS;
  }

  const leads = filtered.slice(0, query.maxLeads);

  return {
    leads,
    source: "demo",
    durationMs: Math.round(performance.now() - startedAt),
    trace: buildTraceForQuery(query, leads.length),
  };
}

export async function regenerateOutreach(
  lead: Lead,
  tone: OutreachTone,
  customNote?: string
): Promise<OutreachEmail> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    const res = await fetch(`${API_BASE_URL}/api/leads/${lead.id}/outreach`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone, customNote, lead }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fallback to tone-tailored generation in Demo Workspace
  }

  await new Promise((resolve) => setTimeout(resolve, 650));

  const topSignal = lead.signals[0]?.title ?? "recent growth initiatives";
  const noteLine = customNote?.trim()
    ? `\nP.S. ${customNote.trim()}\n`
    : "";

  if (tone === "direct") {
    return {
      tone,
      subject: `Quick question about ${lead.companyName} (${topSignal})`,
      body: `Hi there,\n\nSaw ${lead.companyName} is focused on ${topSignal.toLowerCase()}. We help ${lead.industry} teams turn live buying signals into booked meetings without manual account research.\n\nWorth a 10-minute look this week?\n${noteLine}\nBest,\nAlex`,
    };
  }

  if (tone === "executive") {
    return {
      tone,
      subject: `${lead.companyName} GTM efficiency + ${topSignal}`,
      body: `Hi Leadership Team,\n\nFollowing ${lead.companyName}'s ${topSignal.toLowerCase()}, scaling outbound pipeline without bloating SDR headcount is usually top of mind.\n\nLeadora combines Olostep web research with explainable intent scoring so your team only pursues verified, high-fit accounts.\n${noteLine}\nOpen to a brief executive overview?\n\nBest,\nAlex`,
    };
  }

  return {
    tone,
    subject: `Researching accounts like ${lead.companyName}`,
    body: `Hi team,\n\nNoticed ${lead.companyName}'s momentum around ${topSignal.toLowerCase()} in ${lead.location}. With ${lead.employeeRange} employees, keeping outbound messaging grounded in real company research makes all the difference.\n\nWe built Leadora to surface those exact signals and draft tailored outreach automatically.\n${noteLine}\nWould you be open to a quick walkthrough?\n\nBest,\nAlex`,
  };
}
