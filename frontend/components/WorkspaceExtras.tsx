"use client";

import { ArrowRight, ArrowUpRight, Globe, Moon, Plus, Sun } from "lucide-react";
import { useState } from "react";
import { useTheme } from "./ThemeProvider";

export function SearchHistoryView({
  history,
  onNewResearch,
  onOpenLeads,
}: {
  history: { query: string; industry: string; location: string; count: number; date: string }[];
  onNewResearch: () => void;
  onOpenLeads: () => void;
}) {

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Good research builds on itself.
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Every search, every opportunity. Pick up where you left off.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewResearch}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8B5CF6]"
        >
          <Plus className="h-3.5 w-3.5" />
          New Research
        </button>
      </div>

      {history.length === 0 ? (
        <div className="card-3d rounded-2xl border border-dashed border-slate-300 bg-[#FAF8FF] p-12 text-center dark:border-slate-700 dark:bg-[#1C1530]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            No search history yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Your completed Olostep research runs will appear here.
          </p>
        </div>
      ) : (
      <div className="overflow-hidden card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] shadow-xs dark:border-slate-800 dark:bg-[#1C1530]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#8B5CF6]/20 text-[11px] text-slate-400 dark:border-slate-800">
              <th className="px-5 py-3 font-medium">Research</th>
              <th className="px-5 py-3 font-medium">Industry</th>
              <th className="px-5 py-3 font-medium">Location</th>
              <th className="px-5 py-3 font-medium">Requested leads</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.map((r, idx) => (
              <tr
                key={`${r.query}-${idx}`}
                onClick={onOpenLeads}
                className="cursor-pointer transition hover:bg-[#F5F3FF]/35 dark:hover:bg-slate-800/40"
              >
                <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                  {r.query}
                </td>
                <td className="px-5 py-3.5 text-slate-500">{r.industry}</td>
                <td className="px-5 py-3.5 text-slate-500">{r.location}</td>
                <td className="px-5 py-3.5 text-slate-500">{r.count}</td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Completed
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right text-slate-500">
                  {r.date} <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}

export function SettingsView({
  backendOnline,
}: {
  backendOnline: boolean | null;
}) {
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState("Mueeza Irfan");
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Make yourself at home.
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Your profile, your preferences, your workspace.
        </p>
      </div>

      <section className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Your profile
        </h2>
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Display name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#7C3AED] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 1800);
            }}
            className="rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8B5CF6]"
          >
            {saved ? "Saved!" : "Save changes"}
          </button>
        </div>
      </section>

      <section className="flex items-center justify-between card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Appearance
          </h2>
          <p className="text-xs text-slate-500">
            Current theme: {theme === "dark" ? "Dark mode" : "Light mode"}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {theme === "dark" ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" />
              Use light mode
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-[#7C3AED]" />
              Use dark mode
            </>
          )}
        </button>
      </section>

      <section className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Globe className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Olostep
              </h2>
              <p className="text-xs text-slate-500">
                Company discovery and website research
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              backendOnline
                ? "bg-emerald-50 text-emerald-700"
                : "bg-[#FAF8FF] text-[#7C3AED]"
            }`}
          >
            {backendOnline ? "Connected" : "Ready"}
          </span>
        </div>
      </section>
    </div>
  );
}

export function HelpView({
  onGoResearch,
  onGoLeads,
  onGoSaved,
}: {
  onGoResearch: () => void;
  onGoLeads: () => void;
  onGoSaved: () => void;
}) {
  const cards = [
    {
      title: "Start with a better brief",
      desc: "Describe what you sell, who it helps, your target market, and the buying signals that matter.",
      cta: "Try a sample search",
      action: onGoResearch,
    },
    {
      title: "Verify before you reach out",
      desc: "Every signal has a source link. Open each lead to inspect evidence before sending outreach.",
      cta: "Explore demo evidence",
      action: onGoLeads,
    },
    {
      title: "Understand your scores",
      desc: "Hot: 80–100. Warm: 60–79. Cold: below 60. Every lead breaks its score down clearly.",
      cta: "View scored leads",
      action: onGoLeads,
    },
    {
      title: "Your shortlist, your next move",
      desc: "Bookmark promising leads, update their status, and download a CSV anytime.",
      cta: "View your saved leads",
      action: onGoSaved,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          A little guidance goes a long way.
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Get comfortable with your new research partner.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <div
            key={c.title}
            className="card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-[#1C1530]"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {c.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              {c.desc}
            </p>
            <button
              type="button"
              onClick={c.action}
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline"
            >
              {c.cta}
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
