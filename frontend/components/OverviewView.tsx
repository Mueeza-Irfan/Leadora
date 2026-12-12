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
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5E2BFF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4F1CE6]"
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
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#11131C]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{label}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-[#5E2BFF] dark:bg-violet-950/60 dark:text-violet-300">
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
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-200/80 bg-gradient-to-r from-violet-50 via-white to-violet-50/50 p-5 dark:border-violet-900/50 dark:from-[#1B1035] dark:via-[#140E29] dark:to-[#1B1035]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5E2BFF] text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#5E2BFF] dark:text-violet-300">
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
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5E2BFF] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#4F1CE6]"
        >
          Let&apos;s find your next lead
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Recent Research & Pipeline Snapshot */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#11131C] lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Recent research
            </h3>
            <button
              type="button"
              onClick={onViewAllLeads}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E2BFF] hover:underline"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {[
              {
                title: "B2B SaaS companies expanding their teams",
                meta: "Today · United States",
                count: `${leads.length} leads`,
              },
              {
                title: "Fintech startups with recent product launches",
                meta: "Yesterday · United States",
                count: "4 leads",
              },
              {
                title: "Growing developer tools companies",
                meta: "Dec 10 · Europe",
                count: "3 leads",
              },
            ].map((item) => (
              <div
                key={item.title}
                onClick={onViewAllLeads}
                className="flex cursor-pointer items-center justify-between gap-3 py-3 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {item.meta}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-slate-500">{item.count}</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Completed
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#11131C] lg:col-span-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Pipeline snapshot
          </h3>
          <div className="mt-5 flex items-center justify-around gap-4">
            <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-[10px] border-[#5E2BFF] text-center">
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                {leads.length}
              </span>
              <span className="text-[10px] text-slate-400">total leads</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-[#5E2BFF]" />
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
          <p className="mt-5 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-500 dark:border-slate-800">
            {hotPct}% of your leads show high buying intent
          </p>
        </div>
      </section>

      {/* Top Opportunities Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#11131C]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Your top opportunities
          </h3>
          <button
            type="button"
            onClick={onViewAllLeads}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E2BFF] hover:underline"
          >
            View all leads <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] text-slate-400 dark:border-slate-800">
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
                  className="cursor-pointer transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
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
                          className="rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-medium text-[#5E2BFF] dark:bg-violet-950/60 dark:text-violet-300"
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
      </section>
    </div>
  );
}
