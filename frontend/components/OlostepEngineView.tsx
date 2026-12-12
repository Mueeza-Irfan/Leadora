"use client";

import { getApiBaseUrl } from "@/lib/api";
import { Lead } from "@/lib/types";
import {
  CheckCircle2,
  Cpu,
  FileSearch,
  Globe,
  MapPin,
  Network,
  Server,
  Sparkles,
} from "lucide-react";

interface OlostepEngineViewProps {
  leads: Lead[];
  backendOnline: boolean | null;
  dataSource: "live" | "demo";
}

const OLOSTEP_MODULES = [
  {
    name: "Olostep Answers",
    endpoint: "POST /v1/answers",
    role: "Discovers ICP-matched companies and verifies executive/product facts with cited sources.",
    icon: Sparkles,
    accent: "text-sky-600 bg-sky-50 border-sky-200",
  },
  {
    name: "Olostep Maps",
    endpoint: "POST /v1/maps",
    role: "Discovers target URLs (/careers, /blog, /changelog, /integrations) across prospect domains.",
    icon: MapPin,
    accent: "text-teal-600 bg-teal-50 border-teal-200",
  },
  {
    name: "Olostep Scrapes",
    endpoint: "POST /v1/scrapes",
    role: "Extracts LLM-ready markdown and exact evidence quotes from high-intent pages in real time.",
    icon: FileSearch,
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200",
  },
  {
    name: "Olostep Crawls",
    endpoint: "POST /v1/crawls",
    role: "Walks multi-page company websites to uncover hiring, expansion, and tech-adoption signals.",
    icon: Network,
    accent: "text-violet-600 bg-[#FAF8FF] border-[#F5F3FF]/60",
  },
];

export function OlostepEngineView({
  leads,
  backendOnline,
  dataSource,
}: OlostepEngineViewProps) {
  const apiUrl = getApiBaseUrl();
  const totalEvidence = leads.reduce((sum, l) => sum + l.evidence.length, 0);
  const totalSignals = leads.reduce((sum, l) => sum + l.signals.length, 0);

  return (
    <div className="space-y-6">
      {/* Connection Summary */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              FastAPI Backend
            </span>
            <Server className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-lg font-bold text-slate-900">
              {backendOnline && dataSource === "live"
                ? "Connected"
                : "Demo Fallback"}
            </span>
            <CheckCircle2
              className={`h-4 w-4 ${
                backendOnline ? "text-emerald-600" : "text-amber-500"
              }`}
            />
          </div>
          <p className="mt-1 font-mono text-[11px] text-slate-500">{apiUrl}</p>
        </div>

        <div className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Verified Web Sources
            </span>
            <Globe className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalEvidence}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Pages scraped &amp; cited across active leads
          </p>
        </div>

        <div className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Signals Extracted
            </span>
            <Cpu className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalSignals}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Structured buying-intent events scored
          </p>
        </div>
      </section>

      {/* 4 Olostep Capabilities */}
      <section className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-6 shadow-xs">
        <div className="border-b border-[#8B5CF6]/20 pb-4">
          <h2 className="text-base font-bold text-slate-900">
            Olostep v1 Research Architecture
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Each discovery run orchestrates four Olostep endpoints to turn raw
            web pages into explainable B2B buying intent.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {OLOSTEP_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.name}
                className="rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${mod.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {mod.name}
                    </span>
                  </div>
                  <code className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-indigo-300">
                    {mod.endpoint}
                  </code>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {mod.role}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Backend API Contract for Teammate */}
      <section className="card-3d rounded-2xl border border-[#25164D] bg-[#140A2E] p-6 text-slate-100">
        <h3 className="text-sm font-semibold text-white">
          FastAPI Integration Contract
        </h3>
        <p className="mt-1 text-xs text-violet-200/70">
          When the Python backend is running at{" "}
          <code className="text-[#A78BFA]">{apiUrl}</code>, LEADORA
          automatically switches from Demo Workspace to Live Mode.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#2C1B5B] bg-[#1B0F3B] p-3">
            <code className="font-mono text-xs font-semibold text-emerald-400">
              GET /health
            </code>
            <p className="mt-1 text-[11px] text-violet-200/70">
              Returns HTTP 200 to activate Live Mode badge.
            </p>
          </div>
          <div className="rounded-xl border border-[#2C1B5B] bg-[#1B0F3B] p-3">
            <code className="font-mono text-xs font-semibold text-[#A78BFA]">
              POST /api/leads/discover
            </code>
            <p className="mt-1 text-[11px] text-violet-200/70">
              Accepts ICP query, runs Olostep, returns scored leads + trace.
            </p>
          </div>
          <div className="rounded-xl border border-[#2C1B5B] bg-[#1B0F3B] p-3">
            <code className="font-mono text-xs font-semibold text-[#F5F3FF]">
              POST /api/leads/{"{id}"}/outreach
            </code>
            <p className="mt-1 text-[11px] text-violet-200/70">
              Regenerates personalized email by tone and custom angle.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
