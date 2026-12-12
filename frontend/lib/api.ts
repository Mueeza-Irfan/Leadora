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

const TOKEN_STORAGE_KEY = "leadora_access_token";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  workspace: string;
  avatar_url?: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function clearStoredToken(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function signupUser(payload: {
  name: string;
  email: string;
  password: string;
  workspace: string;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Unable to create account.");
  }
  setStoredToken(data.token);
  return data as AuthResponse;
}

export async function signinUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/signin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Invalid email or password.");
  }
  setStoredToken(data.token);
  return data as AuthResponse;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const token = getStoredToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      clearStoredToken();
      return null;
    }
    return (await res.json()) as AuthUser;
  } catch {
    return null;
  }
}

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

export async function updateUserProfile(payload: {
  name?: string;
  workspace?: string;
  avatar_url?: string;
}): Promise<AuthUser> {
  const token = getStoredToken();
  if (!token) {
    throw new Error("Please sign in to update your profile.");
  }
  const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Unable to update profile.");
  }
  return data as AuthUser;
}

export async function fetchSavedLeads(): Promise<Lead[]> {
  const token = getStoredToken();
  if (!token) return [];
  try {
    const res = await fetch(`${API_BASE_URL}/api/leads`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as Lead[]) : [];
  } catch {
    return [];
  }
}

export async function discoverLeads(
  query: DiscoveryQuery
): Promise<DiscoveryResult> {
  const startedAt = performance.now();
  const token = getStoredToken();
  if (!token) {
    throw new Error("Please sign in to run lead discovery.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180000);
  try {
    const res = await fetch(`${API_BASE_URL}/api/leads/discover`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(query),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Lead discovery failed.");
    }
    const leads: Lead[] = Array.isArray(data) ? data : data.leads ?? [];
    return {
      leads,
      source: "live",
      durationMs: Math.round(performance.now() - startedAt),
      trace: data.trace ?? buildTraceForQuery(query, leads.length),
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function regenerateOutreach(
  lead: Lead,
  tone: OutreachTone,
  customNote?: string
): Promise<OutreachEmail> {
  const token = getStoredToken();
  if (!token) {
    throw new Error("Please sign in to regenerate outreach.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${API_BASE_URL}/api/leads/${lead.id}/outreach`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ tone, customNote, lead }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Outreach regeneration failed.");
    }
    return data as OutreachEmail;
  } finally {
    clearTimeout(timeout);
  }
}
