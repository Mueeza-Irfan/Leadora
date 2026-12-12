"use client";

import {
  ArrowRight,
  Bookmark,
  HelpCircle,
  History,
  LayoutGrid,
  Plus,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { LeadoraLogo } from "./LeadoraLogo";

export type WorkspaceTab =
  | "overview"
  | "research"
  | "leads"
  | "saved"
  | "history"
  | "settings"
  | "help";

interface WorkspaceSidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onBackToLanding: () => void;
  leadCount: number;
  savedCount: number;
  backendOnline: boolean | null;
}

export function WorkspaceSidebar({
  activeTab,
  onSelectTab,
  onBackToLanding,
  leadCount,
  savedCount,
  backendOnline,
}: WorkspaceSidebarProps) {
  const workspaceItems: {
    id: WorkspaceTab;
    label: string;
    icon: typeof LayoutGrid;
    badge?: number;
    hasPlus?: boolean;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "research", label: "New Research", icon: Search, hasPlus: true },
    { id: "leads", label: "All Leads", icon: Users, badge: leadCount },
    { id: "saved", label: "Saved Leads", icon: Bookmark, badge: savedCount },
    { id: "history", label: "Search History", icon: History },
  ];

  const prefItems: {
    id: WorkspaceTab;
    label: string;
    icon: typeof Settings;
  }[] = [
    { id: "settings", label: "Settings", icon: Settings },
    { id: "help", label: "Help & support", icon: HelpCircle },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[#8B5CF6]/35 bg-[#FAF8FF] dark:border-slate-800 dark:bg-[#7C3AED] lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:border-b-0 lg:border-r">
      <div>
        {/* Transparent Logo Header */}
        <div className="border-b border-[#8B5CF6]/20 px-4 py-4 dark:border-slate-800/80">
          <button
            type="button"
            onClick={onBackToLanding}
            className="text-left transition opacity-95 hover:opacity-100"
            title="Back to Leadora Home"
          >
            <LeadoraLogo compact />
          </button>
        </div>

        {/* Workspace Pill */}
        <div className="px-3 pt-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#8B5CF6]/20 bg-[#F5F3FF]/35 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF8FF] text-xs font-bold text-[#7C3AED] dark:bg-[#7C3AED]/30 dark:text-[#F5F3FF]">
              L
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                My workspace
              </p>
              <p className="truncate text-[10px] text-slate-500">
                {backendOnline ? "Olostep Live" : "Olostep Ready"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible">
          <p className="hidden px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 lg:block">
            Workspace
          </p>
          {workspaceItems.map(({ id, label, icon: Icon, badge, hasPlus }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-[#FAF8FF] font-semibold text-[#7C3AED] dark:bg-[#7C3AED]/25 dark:text-[#F5F3FF]"
                    : "text-slate-600 hover:bg-[#FAF8FF] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </span>
                {hasPlus && <Plus className="h-3.5 w-3.5 opacity-60" />}
                {typeof badge === "number" && badge > 0 && (
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}

          <p className="hidden px-2.5 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400 lg:block">
            Preferences
          </p>
          {prefItems.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-[#FAF8FF] font-semibold text-[#7C3AED] dark:bg-[#7C3AED]/25 dark:text-[#F5F3FF]"
                    : "text-slate-600 hover:bg-[#FAF8FF] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom CTA Card */}
      <div className="hidden space-y-3 border-t border-[#8B5CF6]/20 p-3 dark:border-slate-800 lg:block">
        <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#F5F3FF]/45 p-3 dark:border-slate-800 dark:bg-slate-900/70">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {backendOnline ? "Olostep Live" : "Olostep Ready"}
          </span>
          <p className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
            Your next customer is out there.
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Find them with a little intelligence.
          </p>
          <button
            type="button"
            onClick={() => onSelectTab("research")}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5E2BFF] py-2 text-xs font-semibold text-white shadow-sm shadow-[#5E2BFF]/25 transition hover:bg-[#4F1CE6]"
          >
            Start researching
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
