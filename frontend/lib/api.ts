import {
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

export async function discoverLeads(
  query: DiscoveryQuery
): Promise<DiscoveryResult> {
  const startedAt = performance.now();

  const res = await fetch(`${API_BASE_URL}/api/leads/discover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(query),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      detail || `Backend returned ${res.status} from /api/leads/discover`
    );
  }

  const data = await res.json();
  const leads: Lead[] = Array.isArray(data) ? data : data.leads ?? [];

  return {
    leads,
    source: "live",
    durationMs: Math.round(performance.now() - startedAt),
    trace: data.trace ?? [],
  };
}

export async function regenerateOutreach(
  lead: Lead,
  tone: OutreachTone,
  customNote?: string
): Promise<OutreachEmail> {
  const res = await fetch(`${API_BASE_URL}/api/leads/${lead.id}/outreach`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tone, customNote, lead }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      detail || `Backend returned ${res.status} from /api/leads/${lead.id}/outreach`
    );
  }

  return await res.json();
}
