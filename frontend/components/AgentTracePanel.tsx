"use client";

import { AgentTraceStep } from "@/lib/types";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Loader2,
  Terminal,
} from "lucide-react";

interface AgentTracePanelProps {
  trace: AgentTraceStep[];
  isRunning: boolean;
  durationMs: number | null;
  leadCount: number;
  onViewLeads: () => void;
}

const LIVE_RUNNING_STAGES: Omit<AgentTraceStep, "latencyMs">[] = [
  {
    id: "run-1",
    stage: "ICP Decomposition & Query Planning",
    method: "Agent",
    endpoint: "agent.plan()",
    detail: "Translating ICP profile and target signals into Olostep search tasks...",
    status: "completed",
  },
  {
    id: "run-2",
    stage: "Company Discovery",
    method: "Answers",
    endpoint: "POST /v1/answers",
    detail: "Searching web for B2B companies matching industry and location...",
    status: "running",
  },
  {
    id: "run-3",
    stage: "Site Structure & URL Mapping",
    method: "Maps",
    endpoint: "POST /v1/maps",
    detail: "Queued: mapping /careers, /blog, and /changelog pages...",
    status: "pending",
  },
  {
    id: "run-4",
    stage: "Signal Extraction & Crawling",
    method: "Crawls",
    endpoint: "POST /v1/crawls",
    detail: "Queued: extracting verified evidence and scoring buying intent...",
    status: "pending",
  },
];

export function AgentTracePanel({
  trace,
  isRunning,
  durationMs,
  leadCount,
  onViewLeads,
}: AgentTracePanelProps) {
  return (
    <section className="overflow-hidden card-3d rounded-2xl border border-[#25164D] bg-[#140A2E] text-slate-100 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#25164D] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C3AED]/25 text-[#A78BFA]">
            <Terminal className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-white">
              Live Agent Execution Trace
            </h3>
            <p className="text-[11px] text-slate-400">
              Autonomous research pipeline across Olostep v1 endpoints
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {durationMs !== null && !isRunning && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              <Clock className="h-3 w-3 text-emerald-400" />
              {durationMs} ms
            </span>
          )}

          {!isRunning && trace.length > 0 && (
            <button
              type="button"
              onClick={onViewLeads}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#8B5CF6]"
            >
              Inspect {leadCount} Scored Leads
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="divide-y divide-slate-800/70 p-4">
        {isRunning ? (
          LIVE_RUNNING_STAGES.map((step) => (
            <div
              key={step.id}
              className="flex items-start justify-between gap-4 py-3 first:pt-1 last:pb-1"
            >
              <div className="flex items-start gap-3">
                {step.status === "completed" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : step.status === "running" ? (
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-indigo-400" />
                ) : (
                  <Bot className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      {step.stage}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                      {step.endpoint}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{step.detail}</p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-slate-500">
                {step.status}
              </span>
            </div>
          ))
        ) : trace.length === 0 ? (
          <div className="py-8 text-center">
            <Bot className="mx-auto h-7 w-7 text-slate-600" />
            <p className="mt-2 text-xs font-medium text-slate-300">
              Agent ready. Configure your ICP above and click &ldquo;Discover &amp;
              Score Leads&rdquo; to watch the live execution trace.
            </p>
          </div>
        ) : (
          trace.map((step) => (
            <div
              key={step.id}
              className="flex items-start justify-between gap-4 py-3 first:pt-1 last:pb-1"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      {step.stage}
                    </span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                      {step.endpoint}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{step.detail}</p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-emerald-400">
                {step.latencyMs}ms
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
