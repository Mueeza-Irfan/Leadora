"use client";

import { exportLeadsToCsv } from "@/lib/csvExport";
import { Lead, OutreachEmail } from "@/lib/types";
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Mail,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { EvidencePanel } from "./EvidencePanel";

interface LeadsTableViewProps {
  title: string;
  subtitle: string;
  leads: Lead[];
  savedIds: string[];
  statuses: Record<string, string>;
  onToggleSave: (id: string) => void;
  onChangeStatus: (id: string, status: string) => void;
  onNewResearch: () => void;
  onUpdateOutreach: (leadId: string, outreach: OutreachEmail) => void;
  initialSelectedLead?: Lead | null;
}

export function LeadsTableView({
  title,
  subtitle,
  leads,
  savedIds,
  statuses,
  onToggleSave,
  onChangeStatus,
  onNewResearch,
  onUpdateOutreach,
  initialSelectedLead = null,
}: LeadsTableViewProps) {
  const [search, setSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [signalFilter, setSignalFilter] = useState("all");
  const [drawerLead, setDrawerLead] = useState<Lead | null>(
    initialSelectedLead
  );
  const [drawerTab, setDrawerTab] = useState<"evidence" | "outreach">(
    "evidence"
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesText =
        !q ||
        lead.companyName.toLowerCase().includes(q) ||
        lead.domain.toLowerCase().includes(q) ||
        lead.location.toLowerCase().includes(q);
      const matchesScore =
        scoreFilter === "all" ||
        (scoreFilter === "hot" && lead.score >= 80) ||
        (scoreFilter === "warm" && lead.score >= 60 && lead.score < 80);
      const matchesSignal =
        signalFilter === "all" ||
        lead.signals.some((s) => s.category === signalFilter);
      return matchesText && matchesScore && matchesSignal;
    });
  }, [leads, search, scoreFilter, signalFilter]);

  const hotCount = leads.filter((l) => l.score >= 80).length;
  const pagesRead = leads.reduce((s, l) => s + l.evidence.length * 4, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportLeadsToCsv(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF8FF] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onNewResearch}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#8B5CF6]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Research
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Companies researched", value: String(leads.length * 3).padStart(2, "0"), icon: FileText },
          { label: "Hot leads", value: String(hotCount).padStart(2, "0"), icon: Flame },
          { label: "Pages read", value: String(pagesRead).padStart(2, "0"), icon: FileText },
          { label: "Research time saved", value: `${(leads.length * 0.45).toFixed(1)} hrs`, icon: Clock },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-4 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{label}</span>
              <Icon className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {value}
            </p>
          </div>
        ))}
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-3.5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies..."
            className="w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#7C3AED] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <select
          value={scoreFilter}
          onChange={(e) => setScoreFilter(e.target.value)}
          className="rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3 py-1.5 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All scores</option>
          <option value="hot">Hot (80+)</option>
          <option value="warm">Warm (60-79)</option>
        </select>

        <select
          value={signalFilter}
          onChange={(e) => setSignalFilter(e.target.value)}
          className="rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3 py-1.5 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All signals</option>
          <option value="hiring">Hiring</option>
          <option value="expansion">Expansion</option>
          <option value="product_launch">New product launch</option>
          <option value="tech_adoption">Tech adoption</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card-3d rounded-2xl border border-dashed border-slate-300 bg-[#FAF8FF] p-12 text-center dark:border-slate-700 dark:bg-[#1C1530]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            No leads yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Run a new research to discover and score B2B prospects with Olostep.
          </p>
          <button
            type="button"
            onClick={onNewResearch}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8B5CF6]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Research
          </button>
        </div>
      ) : (
      <div className="overflow-hidden card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] shadow-xs dark:border-slate-800 dark:bg-[#1C1530]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#8B5CF6]/20 bg-[#F5F3FF]/35 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                <th className="px-4 py-3 font-semibold">Company</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Lead score</th>
                <th className="px-4 py-3 font-semibold">Buying signals</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((lead) => {
                const isSaved = savedIds.includes(lead.id);
                const status = statuses[lead.id] ?? "New";
                return (
                  <tr
                    key={lead.id}
                    onClick={() => {
                      setDrawerLead(lead);
                      setDrawerTab("evidence");
                    }}
                    className="cursor-pointer transition hover:bg-[#F5F3FF]/45 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {lead.companyName}
                      </div>
                      <a
                        href={
                          lead.domain.startsWith("http")
                            ? lead.domain
                            : `https://${lead.domain}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#7C3AED] hover:underline dark:text-[#A78BFA]"
                      >
                        {lead.domain}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {lead.location}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          lead.score >= 80
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {lead.score} {lead.score >= 80 ? "Hot" : "Warm"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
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
                    <td
                      className="px-4 py-3.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={status}
                        onChange={(e) =>
                          onChangeStatus(lead.id, e.target.value)
                        }
                        className="rounded-lg border border-[#8B5CF6]/35 bg-[#FAF8FF] px-2 py-1 text-[11px] font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <option>New</option>
                        <option>Contacted</option>
                        <option>Replied</option>
                      </select>
                    </td>
                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleSave(lead.id)}
                          aria-label="Bookmark lead"
                          className={`rounded-lg p-1.5 transition ${
                            isSaved
                              ? "text-[#7C3AED]"
                              : "text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${
                              isSaved ? "fill-current" : ""
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerLead(lead);
                            setDrawerTab("outreach");
                          }}
                          aria-label="Draft outreach email"
                          title="Draft outreach email"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:text-[#7C3AED]"
                        >
                          <Mail className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerLead(lead);
                            setDrawerTab("evidence");
                          }}
                          aria-label="Inspect lead"
                          title="Inspect evidence & score"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:text-[#7C3AED]"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Slide-over Lead Detail Drawer */}
      {drawerLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="relative h-full w-full max-w-lg overflow-y-auto bg-[#FAF8FF] p-4 dark:bg-[#1C1530]">
            <button
              type="button"
              onClick={() => setDrawerLead(null)}
              className="mb-3 inline-flex items-center gap-1 rounded-lg border border-[#8B5CF6]/35 bg-[#FAF8FF] px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>
            <EvidencePanel
              key={drawerLead.id}
              lead={drawerLead}
              activeTab={drawerTab}
              onTabChange={setDrawerTab}
              onUpdateOutreach={onUpdateOutreach}
            />
          </div>
        </div>
      )}
    </div>
  );
}
