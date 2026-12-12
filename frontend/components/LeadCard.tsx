"use client";

import { Lead } from "@/lib/types";
import {
  Building2,
  CheckSquare,
  ExternalLink,
  Mail,
  MapPin,
  SearchCheck,
  Square,
  Users,
} from "lucide-react";
import { SignalCategoryBadge } from "./SignalBadge";

interface LeadCardProps {
  lead: Lead;
  isSelected: boolean;
  isCheckedForCsv: boolean;
  onSelect: () => void;
  onToggleCsv: () => void;
  onOpenOutreach: () => void;
}

function getScoreBadgeClasses(score: number): string {
  if (score >= 85) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
  }
  if (score >= 70) {
    return "bg-amber-50 text-amber-700 ring-amber-600/20";
  }
  return "bg-slate-100 text-slate-700 ring-slate-500/20";
}

export function LeadCard({
  lead,
  isSelected,
  isCheckedForCsv,
  onSelect,
  onToggleCsv,
  onOpenOutreach,
}: LeadCardProps) {
  return (
    <article
      onClick={onSelect}
      className={`group cursor-pointer card-3d rounded-2xl border p-4 transition-all ${
        isSelected
          ? "border-[#7C3AED] bg-[#FAF8FF]/40 shadow-md ring-2 ring-violet-100"
          : "border-[#8B5CF6]/35 bg-[#FAF8FF] hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <button
            type="button"
            aria-label={`Select ${lead.companyName} for CSV export`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCsv();
            }}
            className="mt-1 text-slate-400 transition hover:text-indigo-600"
          >
            {isCheckedForCsv ? (
              <CheckSquare className="h-4 w-4 text-indigo-600" />
            ) : (
              <Square className="h-4 w-4" />
            )}
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-700">
                {lead.companyName}
              </h3>
              <a
                href={`https://${lead.domain}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
              >
                {lead.domain}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {lead.industry}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {lead.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {lead.employeeRange} employees
              </span>
            </div>
          </div>
        </div>

        <div
          className={`flex shrink-0 flex-col items-center rounded-xl px-3 py-1.5 ring-1 ring-inset ${getScoreBadgeClasses(
            lead.score
          )}`}
        >
          <span className="text-lg font-bold leading-none">{lead.score}</span>
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider opacity-80">
            Intent
          </span>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600">
        {lead.matchSummary}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {lead.signals.map((sig) => (
          <SignalCategoryBadge key={sig.id} category={sig.category} />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#8B5CF6]/20 pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <SearchCheck className="h-3.5 w-3.5 text-emerald-600" />
          {lead.evidence.length} verified{" "}
          {lead.evidence.length === 1 ? "source" : "sources"}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="rounded-lg border border-[#8B5CF6]/35 bg-[#FAF8FF] px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-[#FAF8FF]"
          >
            Inspect Evidence
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenOutreach();
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[#140A2E] px-2.5 py-1 text-xs font-medium text-white transition hover:bg-[#7C3AED]"
          >
            <Mail className="h-3 w-3" />
            Outreach
          </button>
        </div>
      </div>
    </article>
  );
}
