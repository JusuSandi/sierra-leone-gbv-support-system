"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Loader2, Search, ShieldCheck } from "lucide-react";
import { trackCase } from "@/lib/case-store";
import type { CaseReferral, CaseStage } from "@/types";

const ease = [0.16, 1, 0.3, 1] as const;

const CODE_PATTERN = /^SL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;

type LookupState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "invalid" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "found"; stage: CaseStage; updatedAt: string; referrals: CaseReferral[] };

function formatAsTyped(raw: string) {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const parts = [cleaned.slice(0, 2), cleaned.slice(2, 6), cleaned.slice(6, 10)].filter(Boolean);
  return parts.join("-");
}

const stageCopy: Record<CaseStage, { title: string; description: string }> = {
  received: {
    title: "Received",
    description: "Your report has reached our case queue and is waiting to be assigned.",
  },
  "in-review": {
    title: "Under review",
    description: "A case officer is reviewing what you shared and deciding next steps.",
  },
  "in-progress": {
    title: "Support in progress",
    description: "A case officer is actively coordinating the support you requested.",
  },
  resolved: {
    title: "Resolved",
    description: "This case has been marked resolved by a case officer.",
  },
};

const referralStatusLabels = {
  planned: "Planned",
  sent: "Referral sent",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function TrackPage() {
  const [input, setInput] = useState("");
  const [state, setState] = useState<LookupState>({ status: "idle" });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const code = input.trim().toUpperCase();

    if (!CODE_PATTERN.test(code)) {
      setState({ status: "invalid" });
      return;
    }

    setState({ status: "loading" });

    try {
      const found = await trackCase(code);
      if (found) {
        setState({
          status: "found",
          stage: found.stage,
          updatedAt: found.updatedAt,
          referrals: found.referrals ?? [],
        });
      } else {
        setState({ status: "not-found" });
      }
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "We could not check this case right now. Please try again.",
      });
    }
  };

  return (
    <div className="mx-auto max-w-140 px-4 py-16 sm:py-24">
      <p className="eyebrow text-dusk">Track a report</p>
      <h1 className="mt-3 text-balance font-display text-[30px] font-semibold leading-tight text-midnight sm:text-[36px]">
        Check your case status.
      </h1>
      <p className="mt-4 max-w-[460px] text-[14.5px] leading-relaxed text-ink/60">
        Enter the private tracking code you were given after submitting a report. Only you have
        this code, and it only reveals the case status.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-9 rounded-[22px] border border-ink/10 bg-white p-6 sm:p-7"
      >
        <label htmlFor="tracking-code" className="text-[12.5px] font-medium uppercase tracking-wide text-ink/40">
          Private tracking code
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="tracking-code"
            value={input}
            onChange={(event) => setInput(formatAsTyped(event.target.value))}
            placeholder="SL-4K7P-2X9Q"
            maxLength={12}
            autoComplete="off"
            className="w-full rounded-xl border border-ink/15 bg-mist px-4 py-3.5 font-mono text-[16px] tracking-[0.08em] text-midnight outline-none placeholder:text-ink/25 focus:border-dawn-gold"
          />
          <button
            type="submit"
            disabled={state.status === "loading"}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-midnight px-6 py-3.5 text-[14px] font-semibold text-mist transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            {state.status === "loading" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
            Check status
          </button>
        </div>

        {state.status === "invalid" && (
          <StatusError message="That does not look like a valid code. It should look like SL-4K7P-2X9Q." />
        )}
        {state.status === "not-found" && (
          <StatusError message="We could not find a case with that code. Double-check it and try again." />
        )}
        {state.status === "error" && <StatusError message={state.message} />}
      </form>

      {state.status === "found" && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <div className="mt-6 rounded-[22px] bg-horizon-soft p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-safe-teal/15">
                <ShieldCheck size={20} className="text-safe-teal-deep" strokeWidth={1.8} />
              </div>
              <div>
                <p className="eyebrow text-dawn-soft">{stageCopy[state.stage].title}</p>
                <p className="font-mono text-[13px] tracking-[0.06em] text-mist/70">{input}</p>
              </div>
            </div>
            <p className="mt-5 text-[14px] leading-relaxed text-mist/85">
              {stageCopy[state.stage].description}
            </p>
            <p className="mt-4 text-[12px] text-mist/55">
              Last updated{" "}
              {new Date(state.updatedAt).toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <div className="mt-5 rounded-[22px] border border-ink/10 bg-white p-6">
            <p className="text-[13px] font-semibold text-midnight">Connected referral services</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink/50">
              These are services a case officer has linked to your report. Contact details are shared by the
              officer when it is safe and appropriate.
            </p>
            <div className="mt-4 space-y-3">
              {state.referrals.length === 0 ? (
                <p className="rounded-xl bg-mist px-4 py-3 text-[12.5px] text-ink/45">
                  No referral services have been connected yet.
                </p>
              ) : (
                state.referrals.map((referral) => (
                  <div key={referral.id} className="rounded-xl border border-ink/8 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-midnight">{referral.serviceName}</p>
                      <span className="rounded-full bg-safe-teal/10 px-2.5 py-1 text-[11px] font-semibold text-safe-teal-deep">
                        {referralStatusLabels[referral.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] capitalize text-ink/40">{referral.category}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function StatusError({ message }: { message: string }) {
  return (
    <p className="mt-4 flex items-center gap-2 text-[13.5px] text-alert">
      <AlertCircle size={15} />
      {message}
    </p>
  );
}
