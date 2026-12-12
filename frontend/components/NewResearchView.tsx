"use client";

import { DiscoveryQuery, SignalCategory } from "@/lib/types";
import {
  CheckCircle2,
  FileSearch,
  Globe,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FormEvent, useState } from "react";

interface NewResearchViewProps {
  onRunResearch: (query: DiscoveryQuery) => Promise<void>;
  isLoading: boolean;
  hasCompletedRun: boolean;
  onViewResults: () => void;
}

const SIGNAL_CHECKBOXES: { id: SignalCategory; label: string }[] = [
  { id: "hiring", label: "Hiring" },
  { id: "expansion", label: "Expansion" },
  { id: "product_launch", label: "New product launch" },
  { id: "tech_adoption", label: "Technology adoption" },
];

const AGENT_PIPELINE = [
  { badge: "Maps", label: "Finding companies in target location", bg: "bg-emerald-50 text-emerald-700" },
  { badge: "Answers", label: "Shortlisting prospects matching your ICP", bg: "bg-sky-50 text-sky-700" },
  { badge: "Scrapes", label: "Extracting company homepages & news", bg: "bg-violet-50 text-[#5E2BFF]" },
  { badge: "Crawls", label: "Researching /careers & /changelog pages", bg: "bg-teal-50 text-teal-700" },
  { badge: "Signals", label: "Detecting live buying signals", bg: "bg-amber-50 text-amber-700" },
  { badge: "Scores", label: "Calculating explainable intent scores", bg: "bg-indigo-50 text-indigo-700" },
  { badge: "Emails", label: "Drafting personalized outreach", bg: "bg-fuchsia-50 text-fuchsia-700" },
];

export function NewResearchView({
  onRunResearch,
  isLoading,
  hasCompletedRun,
  onViewResults,
}: NewResearchViewProps) {
  const [icpDescription, setIcpDescription] = useState(
    "We help B2B SaaS teams automate outbound account research and turn live buying signals into qualified pipeline."
  );
  const [industry, setIndustry] = useState("B2B SaaS");
  const [location, setLocation] = useState("United States");
  const [companySize, setCompanySize] = useState("Any company size");
  const [signalFocus, setSignalFocus] = useState<SignalCategory[]>([
    "hiring",
    "expansion",
  ]);
  const [maxLeads, setMaxLeads] = useState(10);

  const toggleSignal = (id: SignalCategory) => {
    setSignalFocus((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onRunResearch({
      industry,
      location,
      icpDescription: `${icpDescription} (${companySize})`,
      signalFocus,
      maxLeads,
    });
  };

  const handleSampleSearch = async () => {
    setIndustry("B2B SaaS");
    setLocation("Austin, TX");
    setSignalFocus(["hiring", "expansion", "product_launch"]);
    await onRunResearch({
      industry: "B2B SaaS",
      location: "Austin, TX",
      icpDescription,
      signalFocus: ["hiring", "expansion", "product_launch"],
      maxLeads: 10,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Find the right companies. Not just more.
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Give your agent a little context. Get back opportunities worth a
          conversation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#11131C] lg:col-span-7"
        >
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Your ideal customer
            </h2>
            <p className="text-xs text-slate-500">
              A better brief makes for better leads.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Your product or service
            </label>
            <textarea
              rows={3}
              value={icpDescription}
              onChange={(e) => setIcpDescription(e.target.value)}
              placeholder="e.g. We help B2B SaaS teams organize customer feedback..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-900 outline-none focus:border-[#5E2BFF] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target industry
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#5E2BFF] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#5E2BFF] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Company size{" "}
              <span className="font-normal text-slate-400">Optional</span>
            </label>
            <select
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#5E2BFF] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option>Any company size</option>
              <option>10-50 employees</option>
              <option>50-250 employees</option>
              <option>250+ employees</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Buying signals to look for
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SIGNAL_CHECKBOXES.map(({ id, label }) => {
                const active = signalFocus.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSignal(id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "border-[#5E2BFF] bg-violet-50 text-[#5E2BFF] dark:bg-violet-950/60 dark:text-violet-300"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Number of leads
            </label>
            <div className="mt-1.5 flex gap-3">
              {[5, 10, 20].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setMaxLeads(num)}
                  className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
                    maxLeads === num
                      ? "border-[#5E2BFF] bg-[#5E2BFF] text-white"
                      : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5E2BFF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4F1CE6] disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )}
              {isLoading ? "Researching..." : "Start Research"}
            </button>

            <button
              type="button"
              onClick={handleSampleSearch}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#5E2BFF]" />
              Try sample search
            </button>
          </div>
        </form>

        {/* Right: Your Agent at Work */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#11131C]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#5E2BFF]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Your agent at work
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {isLoading
                ? "Running Olostep research pipeline..."
                : hasCompletedRun
                ? "Research complete — leads scored & ready"
                : "Ready when you are"}
            </p>

            <div className="mt-4 space-y-2.5">
              {AGENT_PIPELINE.map((step) => (
                <div
                  key={step.badge}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    {isLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#5E2BFF]" />
                    ) : hasCompletedRun ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
                    )}
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${step.bg}`}
                    >
                      {step.badge}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {step.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {hasCompletedRun && !isLoading && (
              <button
                type="button"
                onClick={onViewResults}
                className="mt-4 w-full rounded-xl bg-[#5E2BFF] py-2 text-xs font-semibold text-white transition hover:bg-[#4F1CE6]"
              >
                View Scored Leads
              </button>
            )}

            <p className="mt-4 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-400 dark:border-slate-800">
              Powered by <strong className="text-slate-600 dark:text-slate-300">Olostep</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#11131C]">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              Intelligence you can trust.
            </h3>
            <div className="mt-3 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#5E2BFF]" />
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Real companies, real context
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Live research draws from company websites and key pages.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5E2BFF]" />
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Evidence, not guesswork
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Live buying signals link to their original source.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <FileSearch className="mt-0.5 h-4 w-4 shrink-0 text-[#5E2BFF]" />
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    A reason behind every score
                  </p>
                  <p className="text-[11px] text-slate-500">
                    See exactly why each opportunity fits your business.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
