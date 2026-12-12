"use client";

import { AuthScreen } from "@/components/AuthScreen";
import { LandingPage } from "@/components/LandingPage";
import { LeadsTableView } from "@/components/LeadsTableView";
import { NewResearchView } from "@/components/NewResearchView";
import { OverviewView } from "@/components/OverviewView";
import { useTheme } from "@/components/ThemeProvider";
import {
  HelpView,
  SearchHistoryView,
  SettingsView,
} from "@/components/WorkspaceExtras";
import {
  WorkspaceSidebar,
  WorkspaceTab,
} from "@/components/WorkspaceSidebar";
import { checkBackendHealth, discoverLeads } from "@/lib/api";
import { DiscoveryQuery, Lead, OutreachEmail } from "@/lib/types";
import { Bell, Moon, Sun } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

const TAB_LABELS: Record<WorkspaceTab, string> = {
  overview: "Overview",
  research: "New Research",
  leads: "All Leads",
  saved: "Saved Leads",
  history: "Search History",
  settings: "Settings",
  help: "Help & support",
};

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function HomePage() {
  const [surface, setSurface] = useState<
    "landing" | "signin" | "signup" | "workspace"
  >(() => readStored("leadora_surface", "landing"));
  const [userInitial, setUserInitial] = useState(() =>
    readStored("leadora_user_initial", "M")
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() =>
    readStored("leadora_active_tab", "overview")
  );
  const [leads, setLeads] = useState<Lead[]>(() =>
    readStored("leadora_leads", [])
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStored("leadora_saved_ids", [])
  );
  const [statuses, setStatuses] = useState<Record<string, string>>(() =>
    readStored("leadora_statuses", {})
  );
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [hasCompletedRun, setHasCompletedRun] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [searchesCount, setSearchesCount] = useState<number>(() =>
    readStored("leadora_searches_count", 0)
  );
  const [history, setHistory] = useState<
    { query: string; industry: string; location: string; count: number; date: string }[]
  >(() => readStored("leadora_history", []));
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    checkBackendHealth().then(setBackendOnline);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("leadora_surface", JSON.stringify(surface));
      localStorage.setItem("leadora_user_initial", JSON.stringify(userInitial));
      localStorage.setItem("leadora_active_tab", JSON.stringify(activeTab));
      localStorage.setItem("leadora_leads", JSON.stringify(leads));
      localStorage.setItem("leadora_saved_ids", JSON.stringify(savedIds));
      localStorage.setItem("leadora_statuses", JSON.stringify(statuses));
      localStorage.setItem("leadora_searches_count", String(searchesCount));
      localStorage.setItem("leadora_history", JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [surface, userInitial, activeTab, leads, savedIds, statuses, searchesCount, history]);

  const handleEnterWorkspace = (
    initialTab: "overview" | "research" | "leads" = "overview"
  ) => {
    setActiveTab(initialTab);
    setSurface("workspace");
  };

  const handleRunResearch = async (query: DiscoveryQuery) => {
    setIsDiscovering(true);
    setResearchError(null);
    try {
      const result = await discoverLeads(query);
      if (result.leads.length === 0) {
        setResearchError(
          "No new leads were returned for this search. Try broadening your target industry or location."
        );
      } else {
        setLeads((prev) => {
          const existingIds = new Set(prev.map((l) => l.id));
          const fresh = result.leads.filter((l) => !existingIds.has(l.id));
          return [...fresh, ...prev];
        });
      }
      setHasCompletedRun(true);
      setSearchesCount((c) => c + 1);
      setHistory((prev) => [
        {
          query: query.icpDescription || `${query.industry} in ${query.location}`,
          industry: query.industry || "General",
          location: query.location || "Global",
          count: result.leads.length,
          date: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        },
        ...prev,
      ]);
    } catch (err) {
      setResearchError(
        err instanceof Error
          ? err.message
          : "Unable to reach backend API. Start FastAPI on http://localhost:8000."
      );
    } finally {
      setIsDiscovering(false);
    }
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const changeStatus = (id: string, status: string) => {
    setStatuses((prev) => ({ ...prev, [id]: status }));
  };

  const handleUpdateOutreach = (leadId: string, outreach: OutreachEmail) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, outreach } : lead))
    );
  };

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!isClient || surface === "landing") {
    return (
      <LandingPage
        onEnterWorkspace={handleEnterWorkspace}
        onOpenAuth={(mode) => setSurface(mode)}
      />
    );
  }

  if (surface === "signin" || surface === "signup") {
    return (
      <AuthScreen
        initialMode={surface}
        onBack={() => setSurface("landing")}
        onSuccess={(user) => {
          setUserInitial((user.name[0] || "M").toUpperCase());
          setActiveTab("overview");
          setSurface("workspace");
        }}
      />
    );
  }

  const savedLeads = leads.filter((l) => savedIds.includes(l.id));

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8FF] text-slate-900 dark:bg-[#7C3AED] dark:text-slate-100 lg:flex-row">
      <WorkspaceSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onBackToLanding={() => setSurface("landing")}
        leadCount={leads.length}
        savedCount={savedLeads.length}
        backendOnline={backendOnline}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-20 border-b border-[#8B5CF6]/35 bg-[#FAF8FF]/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#7C3AED]/90">
          <div className="flex items-center justify-between px-5 py-3 sm:px-8">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Workspace</span>
              <span>/</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {TAB_LABELS[activeTab]}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {backendOnline ? "Olostep live" : "Olostep ready"}
              </span>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                aria-label="Notifications"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
              </button>

              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF8FF] text-xs font-bold text-[#7C3AED] dark:bg-[#7C3AED]/30 dark:text-[#F5F3FF]">
                {userInitial}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          {activeTab === "overview" && (
            <OverviewView
              leads={leads}
              searchesCount={searchesCount}
              onNewResearch={() => setActiveTab("research")}
              onViewAllLeads={() => setActiveTab("leads")}
              onInspectLead={() => setActiveTab("leads")}
            />
          )}

          {activeTab === "research" && (
            <div className="space-y-4">
              {researchError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                  {researchError}
                </div>
              )}
              <NewResearchView
                onRunResearch={handleRunResearch}
                isLoading={isDiscovering}
                hasCompletedRun={hasCompletedRun}
                onViewResults={() => setActiveTab("leads")}
              />
            </div>
          )}

          {activeTab === "leads" && (
            <LeadsTableView
              title="Every lead, a new possibility."
              subtitle="Research-backed opportunities, ranked by how well they fit your business."
              leads={leads}
              savedIds={savedIds}
              statuses={statuses}
              onToggleSave={toggleSave}
              onChangeStatus={changeStatus}
              onNewResearch={() => setActiveTab("research")}
              onUpdateOutreach={handleUpdateOutreach}
            />
          )}

          {activeTab === "saved" && (
            <LeadsTableView
              title="Your shortlisted opportunities."
              subtitle="Bookmarked leads ready for outreach and export."
              leads={savedLeads}
              savedIds={savedIds}
              statuses={statuses}
              onToggleSave={toggleSave}
              onChangeStatus={changeStatus}
              onNewResearch={() => setActiveTab("research")}
              onUpdateOutreach={handleUpdateOutreach}
            />
          )}

          {activeTab === "history" && (
            <SearchHistoryView
              history={history}
              onNewResearch={() => setActiveTab("research")}
              onOpenLeads={() => setActiveTab("leads")}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView backendOnline={backendOnline} />
          )}

          {activeTab === "help" && (
            <HelpView
              onGoResearch={() => setActiveTab("research")}
              onGoLeads={() => setActiveTab("leads")}
              onGoSaved={() => setActiveTab("saved")}
            />
          )}
        </main>

        <footer className="border-t border-[#8B5CF6]/35 px-5 py-4 text-[11px] text-slate-400 dark:border-slate-800 sm:px-8">
          © 2026 Leadora. Find smarter. Connect better.
        </footer>
      </div>
    </div>
  );
}
