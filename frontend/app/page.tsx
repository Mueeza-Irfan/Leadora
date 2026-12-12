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
  clearStoredToken,
  discoverLeads,
  fetchCurrentUser,
  fetchSavedLeads,
  updateUserProfile,
} from "@/lib/api";
import { DiscoveryQuery, Lead, OutreachEmail } from "@/lib/types";
import { Bell, Camera, LogOut, Moon, Sun } from "lucide-react";
import { ChangeEvent, useEffect, useState } from "react";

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
  const [searchHistory, setSearchHistory] = useState<
    { query: string; industry: string; location: string; count: number; date: string }[]
  >([]);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSavingAvatar(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Failed to read image"));
        reader.readAsDataURL(file);
      });
      const updated = await updateUserProfile({ avatar_url: dataUrl });
      setCurrentUser(updated);
    } finally {
      setIsSavingAvatar(false);
    }
  };

  const handleSignOut = () => {
    clearStoredToken();
    setCurrentUser(null);
    setLeads([]);
    setSavedIds([]);
    setShowProfile(false);
    setSurface("landing");
  };

  useEffect(() => {
    checkBackendHealth().then(setBackendOnline);
    fetchCurrentUser().then((user) => {
      if (user) {
        setCurrentUser(user);
        setUserInitial((user.name[0] || "U").toUpperCase());
        setSurface("workspace");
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
      setLeads((prev) => {
        const seen = new Set(result.leads.map((l) => l.domain.toLowerCase()));
        const kept = prev.filter((l) => !seen.has(l.domain.toLowerCase()));
        return [...result.leads, ...kept];
      });
      setHasCompletedRun(true);
      setSearchesCount((c) => c + 1);
      setSearchHistory((prev) => [
        {
          query: query.icpDescription || query.industry,
          industry: query.industry || "B2B",
          location: query.location || "Global",
          count: result.leads.length,
          date: "Just now",
        },
        ...prev,
      ]);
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

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications((v) => !v);
                    setShowProfile(false);
                  }}
                  aria-label="Notifications"
                  className="relative rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#5E2BFF]" />
                </button>

                {showNotifications && (
                  <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-[#121521]">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Notifications
                    </p>
                    <div className="mt-2 space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
                      <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900/70">
                        <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {backendOnline ? "Olostep Live Connected" : "Workspace Ready"}
                        </p>
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                          Real-time web research &amp; Gemini scoring active.
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900/70">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {leads.length} leads in workspace
                        </p>
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                          Saved leads sync automatically with your account.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfile((v) => !v);
                    setShowNotifications(false);
                  }}
                  aria-label="User profile"
                  className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-violet-200 bg-violet-100 text-xs font-bold text-[#5E2BFF] transition hover:ring-2 hover:ring-[#5E2BFF]/40 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300"
                >
                  {currentUser.avatar_url ? (
                    <img
                      src={currentUser.avatar_url}
                      alt={currentUser.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userInitial
                  )}
                </button>

                {showProfile && (
                  <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-[#121521]">
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-100 text-sm font-bold text-[#5E2BFF] dark:bg-violet-950 dark:text-violet-300">
                        {currentUser.avatar_url ? (
                          <img
                            src={currentUser.avatar_url}
                            alt={currentUser.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          userInitial
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {currentUser.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {currentUser.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-2.5 text-[11px] dark:bg-slate-900/70">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Workspace</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {currentUser.workspace}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Password</span>
                        <span className="font-mono text-slate-600 dark:text-slate-400">
                          ••••••••
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-col gap-2">
                      <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                        <Camera className="h-3.5 w-3.5" />
                        {isSavingAvatar ? "Saving DP..." : "Upload / Change DP"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-950/70"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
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
              history={searchHistory}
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
