"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  FileSearch,
  Globe,
  Mail,
  MapPin,
  Network,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import { useState } from "react";
import { LeadoraLogo } from "./LeadoraLogo";

interface LandingPageProps {
  onEnterWorkspace: (initialView?: "overview" | "research" | "leads") => void;
  onOpenAuth: (mode: "signin" | "signup") => void;
}

export function LandingPage({
  onEnterWorkspace,
  onOpenAuth,
}: LandingPageProps) {
  const [showVideoDemo, setShowVideoDemo] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF8FF] text-slate-900 dark:bg-[#1C1530] dark:text-slate-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#8B5CF6]/20 bg-[#FAF8FF]/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#1C1530]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <LeadoraLogo compact showTagline={false} />

          <nav className="hidden items-center gap-7 text-xs font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#how-it-works" className="transition hover:text-[#7C3AED]">
              How it works
            </a>
            <a href="#why-leadora" className="transition hover:text-[#7C3AED]">
              Why Leadora
            </a>
            <button
              type="button"
              onClick={() => onEnterWorkspace("overview")}
              className="transition hover:text-[#7C3AED]"
            >
              Explore demo
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth("signin")}
              className="text-xs font-semibold text-slate-700 transition hover:text-[#7C3AED] dark:text-slate-300"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("signup")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#7C3AED]/25 transition hover:bg-[#8B5CF6]"
            >
              Get started
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#8B5CF6]/20 bg-gradient-to-b from-slate-50/70 via-white to-white py-16 dark:border-slate-800/70 dark:from-[#120D24] dark:via-[#7C3AED] dark:to-[#7C3AED] sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F3FF]/50 bg-[#FAF8FF]/60 px-3 py-1 text-[11px] font-semibold text-[#7C3AED] dark:border-[#F5F3FF]/40 dark:bg-[#F5F3FF]/15 dark:text-[#FAF8FF]">
              <Sparkles className="h-3 w-3 text-[#F5F3FF]" />
              Your AI-powered B2B research partner
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Leadora.
              <span className="block">Find smarter.</span>
              <span className="block text-[#7C3AED]">Connect better.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Turn your ideal customer profile into real opportunities. Discover
              the right companies, understand their buying signals, and start
              conversations that count.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onEnterWorkspace("research")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/25 transition hover:bg-[#8B5CF6]"
              >
                Find your next customer
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowVideoDemo(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B5CF6]/35 bg-[#FAF8FF] px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-[#FAF8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Explore live demo
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Explainable lead scores
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Evidence-backed outreach
              </span>
            </div>
          </div>

          {/* 3D Floating AI Research Hub */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md">
              <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#7C3AED]/20 via-[#8B5CF6]/10 to-emerald-400/15 blur-2xl" />

              <div className="animate-float card-3d relative rounded-3xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-6 shadow-2xl shadow-[#7C3AED]/15 dark:border-slate-800 dark:bg-slate-900/95">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-[#7C3AED] dark:text-[#A78BFA]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Olostep Live Signal Radar
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold normal-case text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    Active Agent
                  </span>
                </div>

                <div className="mt-5 space-y-2.5">
                  {[
                    { step: "Olostep Answers", detail: "Matched 14 ICP companies", pct: "96%" },
                    { step: "Olostep Maps", detail: "Scanned /careers & /contact", pct: "100%" },
                    { step: "Olostep Scrapes", detail: "Extracted verified email & quote", pct: "92%" },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="flex items-center justify-between card-3d rounded-2xl border border-[#8B5CF6]/20 bg-[#F5F3FF]/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.step}
                        </p>
                        <p className="text-[11px] text-slate-500">{item.detail}</p>
                      </div>
                      <span className="rounded-full bg-[#7C3AED]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#7C3AED] dark:text-[#A78BFA]">
                        {item.pct}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between card-3d rounded-2xl border border-[#8B5CF6]/25 bg-white/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/50">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Outreach Ready
                    </p>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Verified contact + personalized email
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("research")}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#6D28D9]"
                  >
                    Launch <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="animate-float-delayed mt-3 flex justify-end">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/30 bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#7C3AED] shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-[#A78BFA]">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  Explainable Intent Score: 94/100
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Steps */}
      <section id="how-it-works" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7C3AED]">
            From Context to Connection
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Three steps. Better opportunities.
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            You bring the vision. Your agent brings the research.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "STEP 01",
                title: "Describe your ideal customer",
                desc: "Tell us about your product, your target market, and the signals you care about.",
                svg: (
                  <svg viewBox="0 0 80 56" fill="none" className="h-14 w-20">
                    <rect x="6" y="8" width="68" height="40" rx="8" fill="#F5F3FF" stroke="#8B5CF6" strokeOpacity="0.4" />
                    <circle cx="28" cy="28" r="10" stroke="#7C3AED" strokeWidth="2" />
                    <circle cx="28" cy="28" r="4" fill="#7C3AED" />
                    <rect x="44" y="21" width="22" height="4" rx="2" fill="#A78BFA" />
                    <rect x="44" y="29" width="16" height="4" rx="2" fill="#C4B5FD" />
                  </svg>
                ),
              },
              {
                step: "STEP 02",
                title: "Let your agent do the research",
                desc: "Your agent discovers companies and explores the pages that reveal real context.",
                svg: (
                  <svg viewBox="0 0 80 56" fill="none" className="h-14 w-20">
                    <rect x="6" y="8" width="68" height="40" rx="8" fill="#F5F3FF" stroke="#8B5CF6" strokeOpacity="0.4" />
                    <circle cx="34" cy="26" r="9" stroke="#7C3AED" strokeWidth="2" />
                    <path d="M41 33L48 40" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
                    <rect x="50" y="18" width="16" height="4" rx="2" fill="#A78BFA" />
                    <rect x="50" y="26" width="12" height="4" rx="2" fill="#C4B5FD" />
                  </svg>
                ),
              },
              {
                step: "STEP 03",
                title: "Make the right connection",
                desc: "Get scored leads, clear evidence, and personalized emails ready to make your own.",
                svg: (
                  <svg viewBox="0 0 80 56" fill="none" className="h-14 w-20">
                    <rect x="6" y="8" width="68" height="40" rx="8" fill="#F5F3FF" stroke="#8B5CF6" strokeOpacity="0.4" />
                    <rect x="18" y="18" width="44" height="22" rx="4" stroke="#7C3AED" strokeWidth="2" fill="#FFFFFF" />
                    <path d="M20 20L40 31L60 20" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="58" cy="18" r="5" fill="#10B981" />
                  </svg>
                ),
              },
            ].map(({ step, title, desc, svg }) => (
              <div
                key={step}
                className="flex flex-col items-center card-3d rounded-2xl border border-[#8B5CF6]/25 bg-[#FAF8FF] p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="mb-2">{svg}</div>
                <span className="mt-2 text-[10px] font-bold tracking-widest text-[#7C3AED] dark:text-[#A78BFA]">
                  {step}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Leadora */}
      <section
        id="why-leadora"
        className="border-y border-[#8B5CF6]/20 bg-[#F5F3FF]/35 py-16 dark:border-slate-800 dark:bg-slate-900/40 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7C3AED]">
            A Little Intelligence Goes a Long Way
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Not just leads. A reason to reach out.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Research that goes deeper",
                desc: "Find companies that match your ideal customer, not just a list of names.",
                icon: Search,
              },
              {
                title: "Signals that matter",
                desc: "Spot hiring, expansion, funding, and other moments that open a door.",
                icon: Target,
              },
              {
                title: "Evidence you can follow",
                desc: "Every live signal connects to its source. Context you can verify.",
                icon: Globe,
              },
              {
                title: "Scores with a reason",
                desc: "Understand relevance, signal strength, evidence quality, and location fit.",
                icon: TrendingUp,
              },
              {
                title: "Outreach that feels personal",
                desc: "Start a real conversation with emails grounded in your research.",
                icon: Mail,
              },
              {
                title: "A pipeline you can take anywhere",
                desc: "Save opportunities, track conversations, and export your shortlist.",
                icon: Download,
              },
            ].map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="card-3d rounded-2xl border border-[#8B5CF6]/30 bg-[#FAF8FF] p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF8FF] text-[#7C3AED] dark:bg-[#1C1530]/25 dark:text-[#F5F3FF]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Powered by Olostep */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Built on Real Web Intelligence
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Powered by Olostep.
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 sm:text-sm">
              Company discovery, location intelligence, website scraping, and
              deep page research — connected into one thoughtful workflow.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Real-time Web Data", "Verified Citations", "AI Extraction"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#8B5CF6]/30 bg-[#F5F3FF] px-3 py-1 text-[11px] font-medium text-[#7C3AED] dark:border-slate-700 dark:bg-slate-800 dark:text-[#A78BFA]"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
            <button
              type="button"
              onClick={() => onEnterWorkspace("research")}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:underline dark:text-[#A78BFA]"
            >
              Try Olostep research live <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                name: "Maps",
                desc: "Find businesses by location",
                icon: MapPin,
              },
              {
                name: "Answers",
                desc: "Discover the right companies",
                icon: Sparkles,
              },
              {
                name: "Scrapes",
                desc: "Extract website data",
                icon: FileSearch,
              },
              {
                name: "Crawls",
                desc: "Research multiple site pages",
                icon: Network,
              },
            ].map(({ name, desc, icon: Icon }) => (
              <div
                key={name}
                className="flex items-start gap-3 card-3d rounded-2xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FAF8FF] text-[#7C3AED] dark:bg-[#1C1530]/25 dark:text-[#F5F3FF]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-[#8B5CF6]/20 bg-[#F5F3FF]/35 py-16 text-center dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-2xl px-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7C3AED]">
            From Research to Real Connections
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Your next great conversation starts here.
          </h2>
          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Find the right company. Know why they fit. Make it personal.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth("signup")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/25 transition hover:bg-[#8B5CF6]"
          >
            Start with Leadora
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Clean Footer (No Lovable Badge) */}
      <footer className="border-t border-[#8B5CF6]/20 py-6 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:px-6">
          <LeadoraLogo compact showTagline={false} />
          <p>© 2026 Leadora. Find smarter. Connect better.</p>
          <span className="font-medium text-slate-600 dark:text-slate-400">
            Powered by Olostep
          </span>
        </div>
      </footer>
      {showVideoDemo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowVideoDemo(false)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl border border-slate-700 bg-[#121521] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-white">
                Leadora — Live Product Demo
              </span>
              <button
                type="button"
                onClick={() => setShowVideoDemo(false)}
                aria-label="Close video demo"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <video
              src="/demo-video.mp4"
              controls
              autoPlay
              playsInline
              className="max-h-[75vh] w-full rounded-xl bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}
