"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import type { SessionUser } from "@/types";

function safeDashboardRedirect(value: string | null) {
  if (!value) return "/dashboard";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/dashboard";
  if (value !== "/dashboard" && !value.startsWith("/dashboard/") && !value.startsWith("/dashboard?")) {
    return "/dashboard";
  }
  return value;
}

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const next = safeDashboardRedirect(searchParams.get("next"));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await apiRequest<{ user: SessionUser }>("/api/auth", {
        method: "POST",
        body: { email, password },
      });
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-midnight-deep px-4 py-10 text-mist">
      <Link
        href="/"
        className="mx-auto mb-5 flex w-full max-w-[1060px] items-center gap-2 text-[13px] font-semibold text-mist/70 transition-colors hover:text-dawn-gold"
      >
        <ArrowLeft size={16} />
        Back
      </Link>
      <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1060px] items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] shadow-[0_24px_70px_-32px_rgba(0,0,0,0.6)] lg:grid-cols-[0.9fr_1.1fr]">
          <section className="flex flex-col justify-between bg-horizon-soft p-8 sm:p-10">
            <div>
              <Link href="/" className="inline-flex items-center gap-2 text-[13px] font-semibold text-dawn-gold">
                <ShieldCheck size={17} />
                Online GBV Support System
              </Link>
              <h1 className="mt-10 font-display text-[34px] font-semibold leading-tight sm:text-[44px]">
                Officer dashboard access
              </h1>
              <p className="mt-5 max-w-[420px] text-[14.5px] leading-relaxed text-mist/70">
                Case managers sign in here to review submitted reports, assign responsibility,
                update case status, and keep survivors informed through their private tracking ID.
              </p>
            </div>

            <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-dawn-gold">
                Central admin
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-mist/70">
                Authorized leadership can create secure case manager accounts and control who
                has access to the case dashboard.
              </p>
            </div>
          </section>

          <section className="bg-mist p-8 text-midnight sm:p-10">
            <div className="mx-auto max-w-[420px]">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-dawn-gold/20 text-[#a3661f]">
                <LockKeyhole size={22} />
              </div>
              <h2 className="mt-7 font-display text-[28px] font-semibold">Sign in securely</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink/55">
                Dashboard access is limited to the central admin and case managers added by the admin.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label htmlFor="email" className="text-[13px] font-semibold text-midnight">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                    className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-4 py-3.5 text-[14.5px] text-midnight outline-none placeholder:text-ink/30 focus:border-dawn-gold"
                    placeholder="officer@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="text-[13px] font-semibold text-midnight">
                    Password
                  </label>
                  <div className="relative mt-2">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                      className="w-full rounded-xl border border-ink/12 bg-white px-4 py-3.5 pr-12 text-[14.5px] text-midnight outline-none placeholder:text-ink/30 focus:border-dawn-gold"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink/40 hover:bg-ink/5 hover:text-midnight"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="flex items-center gap-2 rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
                    <AlertCircle size={14} />
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-midnight px-6 py-3.5 text-[14.5px] font-semibold text-mist transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  {submitting ? "Checking access" : "Access dashboard"}
                </button>
              </form>

              <p className="mt-6 text-center text-[12.5px] text-ink/45">
                Reporting a case does not require login.{" "}
                <Link href="/report" className="font-semibold text-dawn-coral">
                  Report anonymously
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
