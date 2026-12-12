export type SignalCategory =
  | "hiring"
  | "expansion"
  | "product_launch"
  | "tech_adoption";

export type OlostepMethod = "Answers" | "Maps" | "Scrapes" | "Crawls";

export type OutreachTone = "consultative" | "direct" | "executive";

export type WorkspaceView = "studio" | "leads" | "engine";

export interface BuyingSignal {
  id: string;
  category: SignalCategory;
  title: string;
  detail: string;
  confidence: number;
  sourceUrl: string;
  sourceMethod: OlostepMethod;
  detectedAt: string;
}

export interface EvidenceItem {
  id: string;
  url: string;
  pageTitle: string;
  snippet: string;
  method: OlostepMethod;
  extractedAt: string;
}

export interface ScoreFactor {
  label: string;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface OutreachEmail {
  subject: string;
  body: string;
  tone: OutreachTone;
}

export interface Lead {
  id: string;
  companyName: string;
  domain: string;
  contactEmail?: string | null;
  industry: string;
  location: string;
  employeeRange: string;
  description: string;
  score: number;
  matchSummary: string;
  scoreBreakdown: ScoreFactor[];
  signals: BuyingSignal[];
  evidence: EvidenceItem[];
  outreach: OutreachEmail;
  status: "new" | "reviewed" | "exported";
}

export interface DiscoveryQuery {
  industry: string;
  location: string;
  icpDescription: string;
  signalFocus: SignalCategory[];
  maxLeads: number;
}

export interface AgentTraceStep {
  id: string;
  stage: string;
  method: OlostepMethod | "Agent";
  endpoint: string;
  detail: string;
  latencyMs: number;
  status: "completed" | "running" | "pending";
}

export interface DiscoveryResult {
  leads: Lead[];
  source: "live" | "demo";
  durationMs: number;
  trace: AgentTraceStep[];
}
