"use client";

import { DiscoveryQuery, SignalCategory } from "@/lib/types";
import {
  Briefcase,
  Cpu,
  Globe,
  Loader2,
  MapPin,
  Rocket,
  Search,
  Sparkles,
} from "lucide-react";
import { FormEvent, useState } from "react";

interface DiscoveryFormProps {
  onDiscover: (query: DiscoveryQuery) => Promise<void>;
  isLoading: boolean;
}

const SIGNAL_OPTIONS: {
  id: SignalCategory;
  label: string;
  icon: typeof Briefcase;
}[] = [
  { id: "hiring", label: "Hiring", icon: Briefcase },
  { id: "expansion", label: "Expansion", icon: Globe },
  { id: "product_launch", label: "Product Launch", icon: Rocket },
  { id: "tech_adoption", label: "Tech Adoption", icon: Cpu },
];

const ICP_PRESETS = [
  {
    label: "B2B Cloud & FinOps",
    industry: "B2B SaaS",
    location: "Austin, TX",
    icpDescription:
      "Mid-market B2B SaaS companies (50-300 employees) scaling outbound sales teams or launching enterprise tiers.",
    signalFocus: ["hiring", "expansion", "product_launch"] as SignalCategory[],
  },
  {
    label: "HealthTech Ops",
    industry: "HealthTech",
    location: "Boston, MA",
    icpDescription:
      "Healthcare workflow automation startups adopting modern RevOps stacks and hiring clinic partnership leads.",
    signalFocus: ["tech_adoption", "hiring"] as SignalCategory[],
  },
  {
    label: "FinTech Marketplaces",
    industry: "FinTech",
    location: "New York, NY",
    icpDescription:
      "B2B payment & treasury platforms releasing new developer APIs and hiring Solutions Architects.",
    signalFocus: ["product_launch", "hiring"] as SignalCategory[],
  },
];

const PIPELINE_STEPS = [
  "Olostep Answers: Discovering ICP companies",
  "Olostep Maps: Filtering by location & footprint",
  "Olostep Scrapes & Crawls: Extracting web evidence",
  "AI Agent: Scoring buying intent & drafting outreach",
];

export function DiscoveryForm({ onDiscover, isLoading }: DiscoveryFormProps) {
  const [industry, setIndustry] = useState("B2B SaaS");
  const [location, setLocation] = useState("");
  const [icpDescription, setIcpDescription] = useState(
    "Mid-market B2B companies (50-500 employees) showing active hiring, expansion, or new product launch signals."
  );
  const [signalFocus, setSignalFocus] = useState<SignalCategory[]>([
    "hiring",
    "expansion",
    "product_launch",
    "tech_adoption",
  ]);
  const [maxLeads, setMaxLeads] = useState(10);

  const toggleSignal = (id: SignalCategory) => {
    setSignalFocus((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyPreset = (preset: (typeof ICP_PRESETS)[number]) => {
    setIndustry(preset.industry);
    setLocation(preset.location);
    setIcpDescription(preset.icpDescription);
    setSignalFocus(preset.signalFocus);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onDiscover({
      industry,
      location,
      icpDescription,
      signalFocus,
      maxLeads,
    });
  };

  return (
    <section className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8B5CF6]/20 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C3AED] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <h2 className="text-base font-semibold text-slate-900">
              Smart Lead Discovery
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Define your Ideal Customer Profile and let Olostep research live
            buying signals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Presets:
          </span>
          {ICP_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-lg border border-[#8B5CF6]/35 bg-[#FAF8FF] px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="industry"
              className="block text-xs font-medium text-slate-700"
            >
              Target Industry
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="industry"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. B2B SaaS, FinTech, HealthTech"
                className="w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-[#FAF8FF] focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-xs font-medium text-slate-700"
            >
              Location (Olostep Maps)
            </label>
            <div className="relative mt-1.5">
              <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Any location (e.g. Austin, NY, UK)"
                className="w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-[#FAF8FF] focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="maxLeads"
              className="block text-xs font-medium text-slate-700"
            >
              Max Prospects
            </label>
            <select
              id="maxLeads"
              value={maxLeads}
              onChange={(e) => setMaxLeads(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-[#FAF8FF] focus:ring-2 focus:ring-indigo-100"
            >
              <option value={5}>Top 5 leads</option>
              <option value={10}>Top 10 leads</option>
              <option value={25}>Top 25 leads</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="icpDescription"
            className="block text-xs font-medium text-slate-700"
          >
            Ideal Customer Profile (ICP)
          </label>
          <textarea
            id="icpDescription"
            rows={2}
            value={icpDescription}
            onChange={(e) => setIcpDescription(e.target.value)}
            placeholder="Describe who you sell to, company size, and what problem they have..."
            className="mt-1.5 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF]/50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-[#FAF8FF] focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600">
              Buying Signals:
            </span>
            {SIGNAL_OPTIONS.map(({ id, label, icon: Icon }) => {
              const active = signalFocus.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleSignal(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-[#7C3AED] bg-[#7C3AED] text-white shadow-xs"
                      : "border-[#8B5CF6]/35 bg-[#FAF8FF] text-slate-600 hover:border-slate-300 hover:bg-[#FAF8FF]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4A1DF0] to-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-500/20 transition hover:from-[#3E15D4] hover:to-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Researching with Olostep...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Discover & Score Leads
              </>
            )}
          </button>
        </div>
      </form>

      {isLoading && (
        <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((step, index) => (
            <div
              key={step}
              className="flex items-center gap-2 text-xs font-medium text-indigo-900"
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white animate-pulse">
                {index + 1}
              </span>
              <span className="truncate">{step}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
