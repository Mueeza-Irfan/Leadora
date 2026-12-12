"use client";

import { ArrowLeft, ArrowRight, Lock, Mail, User } from "lucide-react";
import { FormEvent, useState } from "react";
import { LeadoraLogo } from "./LeadoraLogo";

interface AuthScreenProps {
  initialMode: "signin" | "signup";
  onSuccess: (user: { name: string; email: string; workspace: string }) => void;
  onBack: () => void;
}

export function AuthScreen({
  initialMode,
  onSuccess,
  onBack,
}: AuthScreenProps) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSuccess({
      name: name.trim() || "Mueeza Irfan",
      email: email.trim() || "team@leadora.ai",
      workspace: workspace.trim() || "My Workspace",
    });
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#FAF8FF] px-4 py-8 dark:bg-[#7C3AED]">
      <div className="mx-auto w-full max-w-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </button>

        <div className="mt-6 rounded-3xl border border-[#8B5CF6]/35 bg-[#FAF8FF] p-7 shadow-xl shadow-violet-950/5 dark:border-slate-800 dark:bg-[#7C3AED]">
          <div className="flex justify-center">
            <LeadoraLogo />
          </div>

          <div className="mt-6 text-center">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {mode === "signin"
                ? "Welcome back"
                : "Create your Leadora account"}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              {mode === "signin"
                ? "Sign in to access your B2B lead intelligence workspace."
                : "Start discovering high-intent prospects with Olostep."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full name
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-[#8B5CF6]/35 bg-[#F5F3FF]/35 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#7C3AED] focus:bg-[#FAF8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Workspace name
                  </label>
                  <input
                    type="text"
                    value={workspace}
                    onChange={(e) => setWorkspace(e.target.value)}
                    placeholder="My Workspace"
                    className="mt-1.5 w-full rounded-xl border border-[#8B5CF6]/35 bg-[#F5F3FF]/35 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#7C3AED] focus:bg-[#FAF8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Your Mail
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[#8B5CF6]/35 bg-[#F5F3FF]/35 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#7C3AED] focus:bg-[#FAF8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#8B5CF6]/35 bg-[#F5F3FF]/35 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#7C3AED] focus:bg-[#FAF8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] py-2.5 text-xs font-semibold text-white shadow-md shadow-[#7C3AED]/25 transition hover:bg-[#8B5CF6]"
            >
              {mode === "signin" ? "Sign in" : "Create account"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          <div className="mt-5 border-t border-[#8B5CF6]/20 pt-4 text-center text-xs text-slate-500 dark:border-slate-800">
            {mode === "signin" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="font-semibold text-[#7C3AED] hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signin")}
                  className="font-semibold text-[#7C3AED] hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-[11px] text-slate-400">
        © 2026 Leadora. Find smarter. Connect better.
      </p>
    </div>
  );
}
