"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  RefreshCcw,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { trackCase } from "@/lib/case-store";
import { sendCaseMessage, submitSurvivorAction } from "@/lib/case-support";
import type {
  CaseAppointment,
  CaseMessage,
  CaseReferral,
  CaseStage,
  SurvivorAction,
  SurvivorActionType,
} from "@/types";

const ease = [0.16, 1, 0.3, 1] as const;

const CODE_PATTERN = /^SL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/;
const MESSAGE_MAX_LENGTH = 1000;

type FoundState = {
  status: "found";
  code: string;
  stage: CaseStage;
  updatedAt: string;
  referrals: CaseReferral[];
  messages: CaseMessage[];
  appointments: CaseAppointment[];
  actions: SurvivorAction[];
};

type LookupState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "invalid" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | FoundState;

function formatAsTyped(raw: string) {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const parts = [cleaned.slice(0, 2), cleaned.slice(2, 6), cleaned.slice(6, 10)].filter(Boolean);
  return parts.join("-");
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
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

const appointmentStatusLabels = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
};

const actionLabels: Record<SurvivorActionType, string> = {
  "support-received": "Support received",
  "support-not-received": "Still need support",
  "closure-approved": "Closure approved",
  "reopen-request": "Reopen requested",
  complaint: "Complaint raised",
};

const actionStatusLabels = {
  new: "New",
  reviewed: "Reviewed",
  resolved: "Resolved",
};

const survivorActions: {
  value: SurvivorActionType;
  label: string;
  hint: string;
  resolvedOnly?: boolean;
  detailRequired?: boolean;
}[] = [
  {
    value: "support-received",
    label: "I received support",
    hint: "Tell the team that the linked support reached you.",
  },
  {
    value: "support-not-received",
    label: "I still need support",
    hint: "Tell the team what is missing or delayed.",
    detailRequired: true,
  },
  {
    value: "closure-approved",
    label: "I agree this case can close",
    hint: "Use this only when you feel the support process is complete.",
    resolvedOnly: true,
  },
  {
    value: "reopen-request",
    label: "Request reopening",
    hint: "Ask the team to reopen the case if more help is needed.",
    detailRequired: true,
  },
  {
    value: "complaint",
    label: "Raise a complaint",
    hint: "Report a problem with support, referral, safety, or follow-up.",
    detailRequired: true,
  },
];

export default function TrackPage() {
  const [input, setInput] = useState("");
  const [state, setState] = useState<LookupState>({ status: "idle" });
  const [messageBody, setMessageBody] = useState("");
  const [actionType, setActionType] = useState<SurvivorActionType>("support-received");
  const [actionBody, setActionBody] = useState("");
  const [supportSubmitting, setSupportSubmitting] = useState(false);
  const [supportError, setSupportError] = useState("");
  const [supportSuccess, setSupportSuccess] = useState("");

  const updateFound = (patch: Partial<FoundState>) => {
    setState((current) => (current.status === "found" ? { ...current, ...patch } : current));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const code = input.trim().toUpperCase();
    setSupportError("");
    setSupportSuccess("");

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
          code: found.code,
          stage: found.stage,
          updatedAt: found.updatedAt,
          referrals: found.referrals ?? [],
          messages: found.messages ?? [],
          appointments: found.appointments ?? [],
          actions: found.actions ?? [],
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

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state.status !== "found" || !messageBody.trim()) return;

    setSupportSubmitting(true);
    setSupportError("");
    setSupportSuccess("");

    try {
      const message = await sendCaseMessage(state.code, messageBody.trim());
      updateFound({ messages: [...state.messages, message] });
      setMessageBody("");
      setSupportSuccess("Your message was sent to the case team.");
    } catch (error) {
      setSupportError(error instanceof Error ? error.message : "Unable to send your message.");
    } finally {
      setSupportSubmitting(false);
    }
  };

  const handleSupportAction = async (event: React.FormEvent) => {
    event.preventDefault();
    if (state.status !== "found") return;

    const selected = survivorActions.find((action) => action.value === actionType);
    if (selected?.detailRequired && actionBody.trim().length < 10) {
      setSupportError("Please share at least 10 characters of detail.");
      return;
    }

    setSupportSubmitting(true);
    setSupportError("");
    setSupportSuccess("");

    try {
      const action = await submitSurvivorAction(state.code, actionType, actionBody.trim());
      updateFound({ actions: [action, ...state.actions] });
      setActionBody("");
      setSupportSuccess("Your support update was sent to the case team.");
    } catch (error) {
      setSupportError(error instanceof Error ? error.message : "Unable to send your support update.");
    } finally {
      setSupportSubmitting(false);
    }
  };

  const visibleActions = survivorActions.filter(
    (action) => !action.resolvedOnly || state.status !== "found" || state.stage === "resolved",
  );

  return (
    <section className="bg-mist py-16 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-160">
      <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
        Track a report
      </p>
      <h1 className="mt-3 text-balance font-display text-[34px] font-semibold leading-tight text-midnight sm:text-[42px]">
        Check your case status.
      </h1>
      <p className="mt-4 max-w-115 text-[15px] leading-relaxed text-ink/60">
        Enter the private code you received after reporting. This page only
        shows your case status and safe support updates.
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-midnight px-7 py-4 text-[15px] font-semibold text-mist transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 sm:text-[16px]"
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
                <p className="font-mono text-[13px] tracking-[0.06em] text-mist/70">{state.code}</p>
              </div>
            </div>
            <p className="mt-5 text-[14px] leading-relaxed text-mist/85">
              {stageCopy[state.stage].description}
            </p>
            <p className="mt-4 text-[12px] text-mist/55">
              Last updated {formatDate(state.updatedAt)}
            </p>
          </div>

          {(supportError || supportSuccess) && (
            <p
              className={`mt-5 rounded-xl border px-4 py-3 text-[13px] ${
                supportError
                  ? "border-alert/20 bg-alert/8 text-alert"
                  : "border-safe-teal/20 bg-safe-teal/10 text-safe-teal-deep"
              }`}
            >
              {supportError || supportSuccess}
            </p>
          )}

          <SupportCard title="Connected referral services">
            <p className="text-[12.5px] leading-relaxed text-ink/50">
              These are services a case officer has linked to your report. Contact details are shared by the
              officer when it is safe and appropriate.
            </p>
            <div className="mt-4 space-y-3">
              {state.referrals.length === 0 ? (
                <EmptyLine text="No referral services have been connected yet." />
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
          </SupportCard>

          <SupportCard title="Messages and updates">
            <div className="space-y-3">
              {state.messages.length === 0 ? (
                <EmptyLine text="No messages yet. You can send a private update below." />
              ) : (
                state.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`rounded-xl px-4 py-3 ${
                      message.sender === "survivor" ? "bg-mist" : "bg-safe-teal/10"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-ink/40">
                      <span className="font-semibold text-ink/65">
                        {message.sender === "survivor" ? "You" : message.senderName || "Case officer"}
                      </span>
                      <span>{formatDate(message.createdAt)}</span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{message.body}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="mt-4">
              <label htmlFor="survivor-message" className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">
                Send a private message
              </label>
              <textarea
                id="survivor-message"
                value={messageBody}
                onChange={(event) => setMessageBody(event.target.value)}
                rows={3}
                maxLength={MESSAGE_MAX_LENGTH}
                disabled={supportSubmitting}
                placeholder="Share a safe update for the case team..."
                className="mt-2 w-full resize-none rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
              />
              <button
                type="submit"
                disabled={!messageBody.trim() || supportSubmitting}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-5 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.02] disabled:opacity-45"
              >
                {supportSubmitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                Send message
              </button>
            </form>
          </SupportCard>

          <SupportCard title="Appointments and follow-up">
            <div className="space-y-3">
              {state.appointments.length === 0 ? (
                <EmptyLine text="No appointments or follow-up dates have been scheduled yet." />
              ) : (
                state.appointments.map((appointment) => (
                  <div key={appointment.id} className="rounded-xl border border-ink/8 px-4 py-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
                          <CalendarDays size={14} className="text-safe-teal-deep" />
                          {appointment.serviceName}
                        </p>
                        <p className="mt-1 text-[12px] text-ink/45">{formatDate(appointment.scheduledFor)}</p>
                        <p className="mt-1 text-[12px] text-ink/45">{appointment.location}</p>
                      </div>
                      <span className="rounded-full bg-dawn-gold/12 px-2.5 py-1 text-[11px] font-semibold text-[#8a571c]">
                        {appointmentStatusLabels[appointment.status]}
                      </span>
                    </div>
                    {appointment.notes && (
                      <p className="mt-3 rounded-xl bg-mist px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink/60">
                        {appointment.notes}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </SupportCard>

          <SupportCard title="Confirm support or request more help">
            <form onSubmit={handleSupportAction} className="space-y-3">
              <label className="block">
                <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">Support action</span>
                <select
                  value={actionType}
                  onChange={(event) => setActionType(event.target.value as SurvivorActionType)}
                  className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight focus:border-dawn-gold focus:outline-none"
                >
                  {visibleActions.map((action) => (
                    <option key={action.value} value={action.value}>
                      {action.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-[12.5px] leading-relaxed text-ink/45">
                {survivorActions.find((action) => action.value === actionType)?.hint}
              </p>
              <textarea
                value={actionBody}
                onChange={(event) => setActionBody(event.target.value)}
                rows={3}
                maxLength={MESSAGE_MAX_LENGTH}
                disabled={supportSubmitting}
                placeholder="Optional note, unless more detail is needed..."
                className="w-full resize-none rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
              />
              <button
                type="submit"
                disabled={supportSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-5 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.02] disabled:opacity-45"
              >
                {supportSubmitting ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
                Send support update
              </button>
            </form>

            <div className="mt-5 space-y-3">
              {state.actions.length === 0 ? (
                <EmptyLine text="No support confirmations or requests have been sent yet." />
              ) : (
                state.actions.map((action) => (
                  <div key={action.id} className="rounded-xl border border-ink/8 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
                        <RefreshCcw size={14} className="text-dawn-coral" />
                        {actionLabels[action.type]}
                      </p>
                      <span className="rounded-full bg-mist px-2.5 py-1 text-[11px] font-semibold text-ink/45">
                        {actionStatusLabels[action.status]}
                      </span>
                    </div>
                    {action.body && (
                      <p className="mt-2 text-[12.5px] leading-relaxed text-ink/60">{action.body}</p>
                    )}
                    <p className="mt-2 text-[11.5px] text-ink/35">{formatDate(action.createdAt)}</p>
                  </div>
                ))
              )}
            </div>
          </SupportCard>

          <p className="mt-5 flex items-start gap-2 rounded-xl border border-dawn-gold/25 bg-dawn-gold/10 px-4 py-3 text-[12.5px] leading-relaxed text-[#8a571c]">
            <MessageSquareText size={15} className="mt-0.5 shrink-0" />
            This page is not monitored in real time. If you are in immediate danger, call the emergency line first.
          </p>
        </motion.div>
      )}
        </div>
      </div>
    </section>
  );
}

function SupportCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 rounded-[22px] border border-ink/10 bg-white p-6">
      <p className="text-[13px] font-semibold text-midnight">{title}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <p className="rounded-xl bg-mist px-4 py-3 text-[12.5px] text-ink/45">{text}</p>;
}

function StatusError({ message }: { message: string }) {
  return (
    <p className="mt-4 flex items-center gap-2 text-[13.5px] text-alert">
      <AlertCircle size={15} />
      {message}
    </p>
  );
}
