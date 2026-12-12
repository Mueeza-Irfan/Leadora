"use client";

import { WorkspaceView } from "@/lib/types";
import { Bot, Cpu, Layers, Radar, Server, ShieldCheck } from "lucide-react";

interface SidebarNavProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  leadCount: number;
  backendOnline: boolean | null;
  dataSource: "live" | "demo";
}

const NAV_ITEMS: {
  id: WorkspaceView;
  label: string;
  description: string;
  icon: typeof Bot;
}[] = [
  {
    id: "studio",
    label: "Agent Studio",
    description: "ICP & live trace",
    icon: Bot,
  },
  {
    id: "leads",
    label: "Lead Intelligence",
    description: "Scores & outreach",
    icon: Layers,
  },
  {
    id: "engine",
    label: "Olostep Engine",
    description: "API & telemetry",
    icon: Cpu,
  },
];

export function SidebarNav({
  activeView,
  onSelectView,
  leadCount,
  backendOnline,
  dataSource,
}: SidebarNavProps) {
  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[#25164D] bg-[#140A2E] text-slate-100 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-[#25164D] px-5 py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4A1DF0] to-[#7C3AED] text-white shadow-lg shadow-[#5E2BFF]/30">
            <Radar className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-wide text-white">
              Leadora
            </h1>
            <p className="truncate text-[11px] font-medium text-violet-200/75">
              Find Smarter. Connect Better.
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex gap-1.5 overflow-x-auto p-3 lg:flex-col lg:space-y-1 lg:overflow-visible">
          <div className="hidden px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-widest text-violet-300/60 lg:block">
            Workspace
          </div>
          {NAV_ITEMS.map(({ id, label, description, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectView(id)}
                className={`group flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  active
                    ? "bg-[#5E2BFF]/25 text-white ring-1 ring-inset ring-[#7C4DFF]/60"
                    : "text-violet-200/75 hover:bg-[#211247] hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? "text-[#A78BFA]"
                        : "text-violet-300/60 group-hover:text-violet-200"
                    }`}
                  />
                  <div>
                    <div className="text-xs font-semibold">{label}</div>
                    <div className="hidden text-[10px] text-violet-300/60 lg:block">
                      {description}
                    </div>
                  </div>
                </div>

                {id === "leads" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-[#5E2BFF] text-white"
                        : "bg-[#25164D] text-violet-200"
                    }`}
                  >
                    {leadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Engine Status */}
      <div className="hidden space-y-2.5 border-t border-[#25164D] p-4 lg:block">
        <div className="rounded-xl border border-[#2C1B5B] bg-[#1B0F3B] p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-100">
              <Server className="h-3.5 w-3.5 text-[#A78BFA]" />
              Backend API
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                backendOnline && dataSource === "live"
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendOnline && dataSource === "live"
                    ? "bg-emerald-400"
                    : "bg-amber-400"
                }`}
              />
              {backendOnline && dataSource === "live" ? "Connected" : "Demo"}
            </span>
          </div>
          <p className="mt-1.5 truncate font-mono text-[10px] text-violet-300/60">
            localhost:8000
          </p>
        </div>

        <div className="flex items-center gap-2 px-1 text-[11px] text-violet-300/70">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>Olostep v1 Research Ready</span>
        </div>
      </div>
    </aside>
  );
}
