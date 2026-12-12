"use client";

import { regenerateOutreach } from "@/lib/api";
import { Lead, OutreachEmail, OutreachTone } from "@/lib/types";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Gauge,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { OlostepMethodBadge, SignalCategoryBadge } from "./SignalBadge";

interface EvidencePanelProps {
  lead: Lead | null;
  activeTab: "evidence" | "outreach";
  onTabChange: (tab: "evidence" | "outreach") => void;
  onUpdateOutreach: (leadId: string, outreach: OutreachEmail) => void;
}

const TONE_OPTIONS: { id: OutreachTone; label: string }[] = [
  { id: "consultative", label: "Consultative" },
  { id: "direct", label: "Direct" },
  { id: "executive", label: "Executive" },
];

export function EvidencePanel({
  lead,
  activeTab,
  onTabChange,
  onUpdateOutreach,
}: EvidencePanelProps) {
  const [tone, setTone] = useState<OutreachTone>(
    lead?.outreach.tone ?? "consultative"
  );
  const [subject, setSubject] = useState(lead?.outreach.subject ?? "");
  const [body, setBody] = useState(lead?.outreach.body ?? "");
  const [recipientEmail, setRecipientEmail] = useState(() => {
    if (lead?.contactEmail) return lead.contactEmail;
    const cleanDomain = (lead?.domain ?? "")
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/.*$/, "");
    return cleanDomain ? `contact@${cleanDomain}` : "";
  });
  const [customNote, setCustomNote] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!lead) {
    return (
      <aside className="flex h-full min-h-[420px] flex-col items-center justify-center card-3d rounded-2xl border border-dashed border-slate-300 bg-[#FAF8FF]/70 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <FileText className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          Select a Lead to Inspect
        </h3>
        <p className="mt-1 max-w-xs text-xs text-slate-500">
          Click any company card to view its explainable AI score, Olostep web
          evidence, and personalized sales outreach.
        </p>
      </aside>
    );
  }

  const handleRegenerate = async (nextTone: OutreachTone = tone) => {
    setIsGenerating(true);
    try {
      const updated = await regenerateOutreach(lead, nextTone, customNote);
      setTone(updated.tone);
      setSubject(updated.subject);
      setBody(updated.body);
      onUpdateOutreach(lead.id, updated);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    const fullEmail = `Subject: ${subject}\n\n${body}`;
    await navigator.clipboard.writeText(fullEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <aside className="sticky top-6 flex flex-col overflow-hidden card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] shadow-sm">
      <div className="border-b border-[#8B5CF6]/20 bg-[#F5F3FF]/35 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {lead.companyName}
              </h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {lead.score}/100
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">{lead.description}</p>
          </div>
        </div>

        <div className="mt-4 flex gap-2 rounded-xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => onTabChange("evidence")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
              activeTab === "evidence"
                ? "bg-[#FAF8FF] text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
            Evidence & Score
          </button>
          <button
            type="button"
            onClick={() => onTabChange("outreach")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
              activeTab === "outreach"
                ? "bg-[#FAF8FF] text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Mail className="h-3.5 w-3.5 text-indigo-600" />
            Personalized Outreach
          </button>
        </div>
      </div>

      {activeTab === "evidence" ? (
        <div className="max-h-[700px] space-y-6 overflow-y-auto p-5">
          {/* Explainable Score Breakdown */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Gauge className="h-3.5 w-3.5 text-indigo-600" />
              Explainable AI Score Breakdown
            </div>
            <div className="mt-3 space-y-3">
              {lead.scoreBreakdown.map((factor) => {
                const pct = Math.round(
                  (factor.points / factor.maxPoints) * 100
                );
                return (
                  <div
                    key={factor.label}
                    className="rounded-xl border border-[#8B5CF6]/20 bg-[#FAF8FF]/60 p-3"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <span>{factor.label}</span>
                      <span className="text-indigo-700">
                        {factor.points} / {factor.maxPoints} pts
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#4A1DF0] to-[#7C3AED] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      {factor.reason}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Buying Signals */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Detected Buying Signals ({lead.signals.length})
            </div>
            <div className="mt-3 space-y-2.5">
              {lead.signals.map((sig) => (
                <div
                  key={sig.id}
                  className="rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <SignalCategoryBadge category={sig.category} />
                    <OlostepMethodBadge method={sig.sourceMethod} />
                  </div>
                  <h4 className="mt-2 text-xs font-semibold text-slate-900">
                    {sig.title}
                  </h4>
                  <p className="mt-1 break-all text-xs text-slate-600">{sig.detail}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Confidence: {sig.confidence}%</span>
                    <a
                      href={sig.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Web Evidence */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Olostep Web Evidence ({lead.evidence.length})
            </div>
            <div className="mt-3 space-y-2.5">
              {lead.evidence.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 truncate text-xs font-semibold text-slate-900 hover:text-indigo-700"
                    >
                      {item.pageTitle}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                    <OlostepMethodBadge method={item.method} />
                  </div>
                  <blockquote className="mt-2 break-all border-l-2 border-emerald-400 pl-2.5 text-xs italic text-slate-600">
                    &ldquo;{item.snippet}&rdquo;
                  </blockquote>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 p-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Outreach Tone
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {TONE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleRegenerate(option.id)}
                  disabled={isGenerating}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    tone === option.id
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-[#8B5CF6]/35 bg-[#FAF8FF] text-slate-600 hover:bg-[#FAF8FF]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="recipient-email"
              className="block text-xs font-semibold text-slate-700"
            >
              Recipient Email
            </label>
            <input
              id="recipient-email"
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="contact@company.com"
              className="mt-1.5 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#7C3AED] focus:bg-[#FAF8FF]"
            />
          </div>

          <div>
            <label
              htmlFor="email-subject"
              className="block text-xs font-semibold text-slate-700"
            >
              Subject Line
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-[#FAF8FF]"
            />
          </div>

          <div>
            <label
              htmlFor="email-body"
              className="block text-xs font-semibold text-slate-700"
            >
              Personalized Email Body
            </label>
            <textarea
              id="email-body"
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 p-3 text-xs leading-relaxed text-slate-800 outline-none focus:border-indigo-500 focus:bg-[#FAF8FF]"
            />
          </div>

          <div>
            <label
              htmlFor="custom-note"
              className="block text-xs font-medium text-slate-600"
            >
              Optional angle / value prop for AI regeneration
            </label>
            <input
              id="custom-note"
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="e.g. Mention our free 14-day pilot for Q2 teams"
              className="mt-1 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleRegenerate(tone)}
              disabled={isGenerating}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#F5F3FF] disabled:opacity-60"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Regenerate Email
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#F5F3FF]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>

            <a
              href={`mailto:${encodeURIComponent(
                recipientEmail.trim()
              )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
                body
              )}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#6D28D9]"
            >
              <Send className="h-3.5 w-3.5" />
              Send Email
            </a>
          </div>
        </div>
      )}
    </aside>
  );
}
