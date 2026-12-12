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
import {
  AuthUser,
  checkBackendHealth,
  discoverLeads,
  fetchCurrentUser,
  fetchSavedLeads,
} from "@/lib/api";
import { DiscoveryQuery, Lead, OutreachEmail } from "@/lib/types";
import { Bell, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const TAB_LABELS: Record<WorkspaceTab, string> = {
  overview: "Overview",
  research: "New Research",
  leads: "All Leads",
  saved: "Saved Leads",
  history: "Search History",
  settings: "Settings",
  help: "Help & support",
};

export default function HomePage() {
  const [surface, setSurface] = useState<
    "landing" | "signin" | "signup" | "workspace"
  >("landing");
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [pendingTab, setPendingTab] = useState<"overview" | "research" | "leads">(
    "overview"
  );
  const [userInitial, setUserInitial] = useState("U");
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [hasCompletedRun, setHasCompletedRun] = useState(false);
  const [searchesCount, setSearchesCount] = useState(0);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    checkBackendHealth().then(setBackendOnline);
    fetchCurrentUser().then((user) => {
      if (user) {
        setCurrentUser(user);
        setUserInitial((user.name[0] || "U").toUpperCase());
        fetchSavedLeads().then((saved) => {
          if (saved.length > 0) setLeads(saved);
        });
      }
    });
  }, []);

  const handleEnterWorkspace = (
    initialTab: "overview" | "research" | "leads" = "overview"
  ) => {
    if (!currentUser) {
      setPendingTab(initialTab);
      setSurface("signin");
      return;
    }
    setActiveTab(initialTab);
    setSurface("workspace");
  };

  const handleRunResearch = async (query: DiscoveryQuery) => {
    setIsDiscovering(true);
    try {
      const result = await discoverLeads(query);
      setLeads(result.leads);
      setHasCompletedRun(true);
      setSearchesCount((c) => c + 1);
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

  if (surface === "landing") {
    return (
      <LandingPage
        onEnterWorkspace={handleEnterWorkspace}
        onOpenAuth={(mode) => setSurface(mode)}
      />
    );
  }

  if (surface === "signin" || surface === "signup" || !currentUser) {
    return (
      <AuthScreen
        initialMode={surface === "signup" ? "signup" : "signin"}
        onBack={() => setSurface("landing")}
        onSuccess={(user) => {
          setCurrentUser(user);
          setUserInitial((user.name[0] || "U").toUpperCase());
          fetchSavedLeads().then((saved) => {
            if (saved.length > 0) setLeads(saved);
          });
          setActiveTab(pendingTab);
          setSurface("workspace");
        }}
      />
    );
  }

  const savedLeads = leads.filter((l) => savedIds.includes(l.id));

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0D14] dark:text-slate-100 lg:flex-row">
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
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#11131C]/90">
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

              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-[#5E2BFF] dark:bg-violet-950 dark:text-violet-300">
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
            <NewResearchView
              onRunResearch={handleRunResearch}
              isLoading={isDiscovering}
              hasCompletedRun={hasCompletedRun}
              onViewResults={() => setActiveTab("leads")}
            />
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

        <footer className="border-t border-slate-200 px-5 py-4 text-[11px] text-slate-400 dark:border-slate-800 sm:px-8">
          © 2026 Leadora. Find smarter. Connect better.
        </footer>
      </div>
    </div>
  );
}
