"use client";

import { Lead } from "@/lib/types";
import {
  ArrowRight,
  ArrowUpRight,
  Flame,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

interface OverviewViewProps {
  leads: Lead[];
  searchesCount: number;
  onNewResearch: () => void;
  onViewAllLeads: () => void;
  onInspectLead: (lead: Lead) => void;
}

export function OverviewView({
  leads,
  searchesCount,
  onNewResearch,
  onViewAllLeads,
  onInspectLead,
}: OverviewViewProps) {
  const hotLeads = leads.filter((l) => l.score >= 80);
  const warmLeads = leads.filter((l) => l.score >= 60 && l.score < 80);
  const coldLeads = leads.filter((l) => l.score < 60);
  const avgScore =
    leads.length > 0
      ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length)
      : 0;
  const hotPct =
    leads.length > 0 ? Math.round((hotLeads.length / leads.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Your next customer starts here.
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            A little intelligence. A lot more opportunity. Here&apos;s your
            pipeline at a glance.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewResearch}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#8B5CF6]"
        >
          <Plus className="h-3.5 w-3.5" />
          New Research
        </button>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total leads",
            value: String(leads.length).padStart(2, "0"),
            sub: "Ready to connect",
            icon: Users,
          },
          {
            label: "Average lead score",
            value: `${avgScore}/100`,
            sub: "Strong ICP match",
            icon: TrendingUp,
          },
          {
            label: "Hot leads",
            value: String(hotLeads.length).padStart(2, "0"),
            sub: "High buying intent",
            icon: Flame,
          },
          {
            label: "Searches run",
            value: String(searchesCount).padStart(2, "0"),
            sub: "Research completed",
            icon: Search,
          },
        ].map(({ label, value, sub, icon: Icon }) => (
          <div
            key={label}
            className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-4 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{label}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF8FF] text-[#7C3AED] dark:bg-[#1C1530]/25 dark:text-[#F5F3FF]">
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {value}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
              {sub}
            </p>
          </div>
        ))}
      </section>

      {/* Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 card-3d rounded-2xl border border-[#F5F3FF]/40 bg-gradient-to-r from-[#FAF8FF]/50 via-[#FAF8FF] to-[#FAF8FF]/40 p-5 dark:border-[#F5F3FF]/30 dark:from-[#1B1035] dark:via-[#140E29] dark:to-[#1B1035]">
        <div className="flex items-center gap-3.5">
          <div className="animate-float flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-[#F5F3FF]">
              Your AI Research Partner
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Less searching. More connecting.
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tell us who you&apos;re looking for. We&apos;ll find the
              companies, signals, and words that open doors.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNewResearch}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8B5CF6]"
        >
          Let&apos;s find your next lead
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Recent Research & Pipeline Snapshot */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530] lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Recent research
            </h3>
            <button
              type="button"
              onClick={onViewAllLeads}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          {searchesCount === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No searches run yet. Start a new research to see your history here.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              <div
                onClick={onViewAllLeads}
                className="flex cursor-pointer items-center justify-between gap-3 py-3 transition hover:bg-[#F5F3FF]/35 dark:hover:bg-slate-800/40"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Latest Olostep discovery run
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {searchesCount} {searchesCount === 1 ? "search" : "searches"} completed
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-slate-500">{leads.length} leads</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Completed
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530] lg:col-span-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Pipeline snapshot
          </h3>
          <div className="mt-5 flex items-center justify-around gap-4">
            {(() => {
              const total = leads.length || 1;
              const hotEnd = Math.round((hotLeads.length / total) * 100);
              const warmEnd = hotEnd + Math.round((warmLeads.length / total) * 100);
              const gradient =
                leads.length === 0
                  ? "conic-gradient(#cbd5e1 0% 100%)"
                  : `conic-gradient(#7C3AED 0% ${hotEnd}%, #F59E0B ${hotEnd}% ${warmEnd}%, #94A3B8 ${warmEnd}% 100%)`;

              return (
                <div
                  className="relative flex h-28 w-28 items-center justify-center rounded-full p-2.5 shadow-inner"
                  style={{ background: gradient }}
                >
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#FAF8FF] text-center dark:bg-[#1C1530]">
                    <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {leads.length}
                    </span>
                    <span className="text-[10px] text-slate-400">total leads</span>
                  </div>
                </div>
              );
            })()}

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-[#7C3AED]" />
                  Hot leads
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {hotLeads.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Warm leads
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {warmLeads.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  Cold leads
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {coldLeads.length}
                </span>
              </div>
            </div>
          </div>
          <p className="mt-5 border-t border-[#8B5CF6]/20 pt-3 text-center text-[11px] text-slate-500 dark:border-slate-800">
            {hotPct}% of your leads show high buying intent
          </p>
        </div>
      </section>

      {/* Top Opportunities Table */}
      <section className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Your top opportunities
          </h3>
          <button
            type="button"
            onClick={onViewAllLeads}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline"
          >
            View all leads <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>

        {leads.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No leads yet — run your first research to discover opportunities.
          </div>
        ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#8B5CF6]/20 text-[11px] text-slate-400 dark:border-slate-800">
                <th className="pb-2.5 font-medium">Company</th>
                <th className="pb-2.5 font-medium">Location</th>
                <th className="pb-2.5 font-medium">Lead score</th>
                <th className="pb-2.5 font-medium">Buying signals</th>
                <th className="pb-2.5 text-right font-medium">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {leads.slice(0, 4).map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => onInspectLead(lead)}
                  className="cursor-pointer transition hover:bg-[#F5F3FF]/35 dark:hover:bg-slate-800/40"
                >
                  <td className="py-3 font-semibold text-slate-900 dark:text-white">
                    {lead.companyName}
                    <span className="block text-[11px] font-normal text-slate-400">
                      {lead.domain}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500">{lead.location}</td>
                  <td className="py-3">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {lead.score} Hot
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      {lead.signals.slice(0, 2).map((s) => (
                        <span
                          key={s.id}
                          className="rounded-md bg-[#FAF8FF] px-2 py-0.5 text-[10px] font-medium text-[#7C3AED] dark:bg-[#1C1530]/25 dark:text-[#F5F3FF]"
                        >
                          {s.category.replace("_", " ")}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 text-right">
                    <ArrowUpRight className="inline h-4 w-4 text-slate-400" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </section>
    </div>
  );
}
