"use client";

import { use, useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  Handshake,
  Loader2,
  MapPin,
  MessageSquareText,
  RefreshCcw,
  Send,
  ShieldAlert,
} from "lucide-react";
import { OfficerAvatar, StageBadge, UrgencyBadge } from "@/components/dashboard/Badges";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  addCaseNote,
  assignOfficer,
  findCase,
  updateCaseStage,
  type CaseStage,
  type StoredCase,
} from "@/lib/case-store";
import { stageLabels, stageOrder } from "@/lib/dashboard-data";
import { getCurrentUser, listOfficers, type Officer } from "@/lib/officers";
import {
  ageRangeOptions,
  genderOptions,
  relationshipOptions,
  supportOptions,
  timeframeOptions,
} from "@/components/forms/report/types";
import { assistanceEntries, categoryLabels } from "@/components/assistance/data";
import {
  createReferral,
  listCaseReferrals,
  updateReferralStatus,
  type CaseReferral,
  type ReferralStatus,
} from "@/lib/referrals";
import { listServices, type SupportService } from "@/lib/services";
import {
  listCaseSupport,
  scheduleCaseAppointment,
  sendCaseMessage,
  updateCaseAppointmentStatus,
  updateSurvivorActionStatus,
  type CaseAppointmentStatus,
  type CaseSupport,
  type SurvivorActionStatus,
  type SurvivorActionType,
} from "@/lib/case-support";
import type { SessionUser } from "@/types";

function labelFrom(options: { value: string; label: string }[], value: string) {
  return options.find((option) => option.value === value)?.label ?? (value || "Not specified");
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const referralStatuses: ReferralStatus[] = ["planned", "sent", "completed", "cancelled"];
const CASE_NOTE_MAX_LENGTH = 1000;
const REFERRAL_NOTES_MAX_LENGTH = 1000;
const MESSAGE_MAX_LENGTH = 1000;
const APPOINTMENT_NOTES_MAX_LENGTH = 600;

const referralStatusLabels: Record<ReferralStatus, string> = {
  planned: "Planned",
  sent: "Sent",
  completed: "Completed",
  cancelled: "Cancelled",
};

const appointmentStatuses: CaseAppointmentStatus[] = ["scheduled", "completed", "cancelled"];
const appointmentStatusLabels: Record<CaseAppointmentStatus, string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
};

const survivorActionStatuses: SurvivorActionStatus[] = ["new", "reviewed", "resolved"];
const survivorActionStatusLabels: Record<SurvivorActionStatus, string> = {
  new: "New",
  reviewed: "Reviewed",
  resolved: "Resolved",
};

const survivorActionLabels: Record<SurvivorActionType, string> = {
  "support-received": "Support received",
  "support-not-received": "Still needs support",
  "closure-approved": "Closure approved",
  "reopen-request": "Reopen requested",
  complaint: "Complaint raised",
};

const emptySupport: CaseSupport = {
  messages: [],
  appointments: [],
  actions: [],
};

const emptyAppointmentForm = {
  serviceName: "",
  scheduledFor: "",
  location: "",
  notes: "",
};

export default function CaseDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const [caseRecord, setCaseRecord] = useState<StoredCase | null | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [referrals, setReferrals] = useState<CaseReferral[]>([]);
  const [services, setServices] = useState<SupportService[]>(assistanceEntries);
  const [support, setSupport] = useState<CaseSupport>(emptySupport);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [referralNotes, setReferralNotes] = useState("");
  const [officerMessage, setOfficerMessage] = useState("");
  const [appointmentForm, setAppointmentForm] = useState(emptyAppointmentForm);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [referralSaving, setReferralSaving] = useState(false);
  const [supportSaving, setSupportSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadCase() {
      const current = await getCurrentUser();
      const canManageAssignments = current?.role === "superadmin" || current?.role === "admin";
      const [record, users, referralItems, serviceItems, supportItems] = await Promise.all([
        findCase(code),
        canManageAssignments ? listOfficers() : Promise.resolve([]),
        listCaseReferrals(code),
        listServices().catch(() => assistanceEntries),
        listCaseSupport(code).catch(() => emptySupport),
      ]);
      return { current, record, users, referralItems, serviceItems, supportItems };
    }

    loadCase()
      .then(({ current, record, users, referralItems, serviceItems, supportItems }) => {
        if (!active) return;
        setCurrentUser(current);
        setCaseRecord(record);
        setOfficers(users);
        setReferrals(referralItems);
        setServices(serviceItems);
        setSupport(supportItems);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load this case.");
        setCaseRecord(null);
      });
    return () => {
      active = false;
    };
  }, [code]);

  if (caseRecord === undefined) {
    return (
      <>
        <Topbar title="Loading case..." />
        <div className="container-page py-8">
          <div className="h-40 animate-pulse rounded-2xl bg-ink/5" />
        </div>
      </>
    );
  }

  if (caseRecord === null) {
    return (
      <>
        <Topbar title="Case not found" />
        <div className="container-page py-12 text-center">
          {error && <p className="mb-4 text-[13px] text-alert">{error}</p>}
          <p className="text-[14px] text-ink/55">
            No case matches <span className="font-mono font-semibold">{code}</span>.
          </p>
          <Link
            href="/dashboard/cases"
            className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-semibold text-dawn-coral"
          >
            <ArrowLeft size={14} /> Back to all cases
          </Link>
        </div>
      </>
    );
  }

  const record = caseRecord;
  const officer = record.assignedOfficer;
  const report = record.report;
  const requestedSupport = new Set(report.supportNeeded.filter((support) => support !== "none"));
  const relevantServices = services.filter((entry) => requestedSupport.has(entry.category));
  const selectedService = relevantServices.find((entry) => entry.id === selectedServiceId);
  const canManageAssignments = currentUser?.role === "superadmin" || currentUser?.role === "admin";
  const canDownloadReport = currentUser?.role === "superadmin";

  const handleStageChange = async (stage: CaseStage) => {
    setSaving(true);
    setError("");
    try {
      setCaseRecord(await updateCaseStage(record.code, stage));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update the case status.");
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (officerId: string) => {
    setSaving(true);
    setError("");
    try {
      setCaseRecord(await assignOfficer(record.code, officerId || null));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to assign this case.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    setSaving(true);
    setError("");
    try {
      setCaseRecord(await addCaseNote(record.code, note.trim()));
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add this note.");
    } finally {
      setSaving(false);
    }
  };

  const refreshReferrals = async () => {
    setReferrals(await listCaseReferrals(record.code));
  };

  const refreshSupport = async () => {
    setSupport(await listCaseSupport(record.code));
  };

  const handleCreateReferral = async () => {
    if (!selectedService) return;
    setReferralSaving(true);
    setError("");
    try {
      await createReferral({
        reportId: record.code,
        serviceName: selectedService.name,
        category: selectedService.category,
        notes: referralNotes,
      });
      setSelectedServiceId("");
      setReferralNotes("");
      await refreshReferrals();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create referral.");
    } finally {
      setReferralSaving(false);
    }
  };

  const handleReferralStatus = async (referralId: string, status: ReferralStatus) => {
    setReferralSaving(true);
    setError("");
    try {
      await updateReferralStatus(referralId, status);
      await refreshReferrals();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update referral.");
    } finally {
      setReferralSaving(false);
    }
  };

  const handleSendOfficerMessage = async () => {
    if (!officerMessage.trim()) return;
    setSupportSaving(true);
    setError("");
    try {
      const message = await sendCaseMessage(record.code, officerMessage.trim());
      setSupport((current) => ({
        ...current,
        messages: [...current.messages, message],
      }));
      setOfficerMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send this message.");
    } finally {
      setSupportSaving(false);
    }
  };

  const handleScheduleAppointment = async () => {
    if (!appointmentForm.serviceName.trim() || !appointmentForm.scheduledFor || !appointmentForm.location.trim()) {
      return;
    }
    setSupportSaving(true);
    setError("");
    try {
      const appointment = await scheduleCaseAppointment(record.code, {
        serviceName: appointmentForm.serviceName.trim(),
        scheduledFor: new Date(appointmentForm.scheduledFor).toISOString(),
        location: appointmentForm.location.trim(),
        notes: appointmentForm.notes.trim(),
      });
      setSupport((current) => ({
        ...current,
        appointments: [...current.appointments, appointment].sort(
          (a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime(),
        ),
      }));
      setAppointmentForm(emptyAppointmentForm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to schedule this follow-up.");
    } finally {
      setSupportSaving(false);
    }
  };

  const handleAppointmentStatus = async (appointmentId: string, status: CaseAppointmentStatus) => {
    setSupportSaving(true);
    setError("");
    try {
      const appointment = await updateCaseAppointmentStatus(record.code, appointmentId, status);
      setSupport((current) => ({
        ...current,
        appointments: current.appointments.map((item) =>
          item.id === appointmentId ? appointment : item,
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update this appointment.");
    } finally {
      setSupportSaving(false);
    }
  };

  const handleSurvivorActionStatus = async (actionId: string, status: SurvivorActionStatus) => {
    setSupportSaving(true);
    setError("");
    try {
      const action = await updateSurvivorActionStatus(record.code, actionId, status);
      setSupport((current) => ({
        ...current,
        actions: current.actions.map((item) => (item.id === actionId ? action : item)),
      }));
      if (action.type === "reopen-request" && status === "reviewed" && record.stage === "resolved") {
        setCaseRecord(await updateCaseStage(record.code, "in-progress"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update this survivor request.");
    } finally {
      setSupportSaving(false);
    }
  };

  return (
    <>
      <Topbar title={record.code} subtitle={`Submitted ${formatDate(record.submittedAt)}`} />

      <div className="container-page grid grid-cols-1 gap-5 py-8 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Link
            href="/dashboard/cases"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink/45 hover:text-ink"
          >
            <ArrowLeft size={13} /> All cases
          </Link>

          {error && (
            <p className="rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
              {error}
            </p>
          )}

          {report.urgency === "immediate" && record.stage !== "resolved" && (
            <div className="flex items-start gap-3 rounded-2xl border border-alert/25 bg-alert/8 p-4">
              <ShieldAlert size={18} className="mt-0.5 shrink-0 text-alert" />
              <p className="text-[13px] leading-relaxed text-alert">
                Reported as immediate danger. Prioritize this case and follow the crisis escalation protocol.
              </p>
            </div>
          )}

          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StageBadge stage={record.stage} />
              <UrgencyBadge urgency={report.urgency} />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Incident types" value={report.incidentTypes.join(", ") || "Not specified"} />
              <Field label="Timeframe" value={labelFrom(timeframeOptions, report.timeframe)} />
              <Field label="Location" value={report.location || "Not specified"} icon={MapPin} />
              <Field
                label="Reporting as"
                value={
                  report.reportingFor === "myself"
                    ? "Survivor, reporting for self"
                    : "On behalf of someone else"
                }
              />
              <Field label="Survivor age range" value={labelFrom(ageRangeOptions, report.ageRange)} />
              <Field label="Survivor gender" value={labelFrom(genderOptions, report.genderOfSurvivor)} />
              {report.reportingFor === "someone-else" && (
                <Field
                  label="Relationship to survivor"
                  value={labelFrom(relationshipOptions, report.relationshipToConcern)}
                />
              )}
              <Field
                label="Support requested"
                value={
                  report.supportNeeded.map((support) => labelFrom(supportOptions, support)).join(", ") ||
                  "None specified"
                }
              />
            </div>

            {report.narrative && (
              <div className="mt-5 border-t border-ink/8 pt-5">
                <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink/35">
                  Narrative
                </p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink/70">{report.narrative}</p>
              </div>
            )}
          </div>

          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <p className="text-[13px] font-semibold text-midnight">Case notes</p>
            <p className="mt-0.5 text-[12px] text-ink/40">Internal log, visible only to officers</p>

            <div className="mt-4 space-y-3">
              {record.notes.length === 0 && (
                <p className="text-[12.5px] text-ink/35">No notes logged yet.</p>
              )}
              {record.notes.map((item) => (
                <div key={item.id} className="rounded-xl bg-mist p-3.5">
                  <div className="flex items-center justify-between text-[11.5px] text-ink/40">
                    <span className="font-semibold text-ink/60">{item.authorName}</span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {formatDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink/75">{item.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2">
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={2}
                maxLength={CASE_NOTE_MAX_LENGTH}
                placeholder="Log an update, a call outcome, or a referral made..."
                className="flex-1 rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddNote}
                disabled={!note.trim() || saving}
                className="flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-xl bg-midnight text-mist transition-transform hover:scale-105 disabled:opacity-30"
              >
                <Send size={15} />
              </button>
            </div>
          </div>

          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
                  <Handshake size={15} className="text-safe-teal-deep" />
                  Referral coordination
                </p>
                <p className="mt-0.5 text-[12px] text-ink/40">
                  Connect this case to listed support services and track referral progress.
                </p>
              </div>
              <span className="rounded-full bg-safe-teal/10 px-2.5 py-1 text-[11px] font-semibold text-safe-teal-deep">
                {referrals.length} linked
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto]">
              <select
                value={selectedServiceId}
                onChange={(event) => setSelectedServiceId(event.target.value)}
                disabled={referralSaving}
                className="w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight focus:border-dawn-gold focus:outline-none"
              >
                <option value="">Select a service</option>
                {relevantServices.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name} - {entry.region}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleCreateReferral}
                disabled={!selectedService || referralSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-midnight px-4 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.01] disabled:opacity-40"
              >
                {referralSaving ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                Link service
              </button>
              <textarea
                value={referralNotes}
                onChange={(event) => setReferralNotes(event.target.value)}
                rows={2}
                maxLength={REFERRAL_NOTES_MAX_LENGTH}
                disabled={referralSaving}
                placeholder="Referral notes, appointment plan, or follow-up instructions..."
                className="rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none lg:col-span-2"
              />
            </div>

            {relevantServices.length === 0 && (
              <p className="mt-3 rounded-xl bg-mist px-4 py-3 text-[12.5px] leading-relaxed text-ink/45">
                No referral service is shown because the survivor selected no support service right now.
              </p>
            )}

            <div className="mt-5 space-y-3">
              {referrals.length === 0 && (
                <p className="rounded-xl bg-mist px-4 py-3 text-[12.5px] text-ink/45">
                  No referrals linked yet.
                </p>
              )}
              {referrals.map((referral) => (
                <div key={referral.id} className="rounded-xl border border-ink/8 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-semibold text-midnight">{referral.serviceName}</p>
                      <p className="mt-0.5 text-[12px] text-ink/40">
                        {categoryLabels[referral.category as keyof typeof categoryLabels] ?? referral.category} -
                        linked {formatDate(referral.createdAt)}
                      </p>
                    </div>
                    <select
                      value={referral.status}
                      onChange={(event) =>
                        handleReferralStatus(referral.id, event.target.value as ReferralStatus)
                      }
                      disabled={referralSaving}
                      className="rounded-full border border-ink/12 bg-white px-3 py-1.5 text-[12px] font-semibold text-midnight focus:border-dawn-gold focus:outline-none"
                    >
                      {referralStatuses.map((status) => (
                        <option key={status} value={status}>
                          {referralStatusLabels[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                  {referral.notes && (
                    <p className="mt-3 rounded-xl bg-mist px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink/60">
                      {referral.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
                  <MessageSquareText size={15} className="text-dawn-coral" />
                  Survivor support follow-up
                </p>
                <p className="mt-0.5 text-[12px] text-ink/40">
                  Safe messages, follow-up appointments, support confirmation, complaints, and reopening requests.
                </p>
              </div>
              <button
                type="button"
                onClick={refreshSupport}
                disabled={supportSaving}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-[11.5px] font-semibold text-ink/50 transition-colors hover:border-dawn-gold/40 hover:text-midnight disabled:opacity-45"
              >
                <RefreshCcw size={12} />
                Refresh
              </button>
            </div>

            <div className="mt-5 space-y-6">
              <section>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">
                  Messages visible to survivor
                </p>
                <div className="mt-3 space-y-3">
                  {support.messages.length === 0 ? (
                    <p className="rounded-xl bg-mist px-4 py-3 text-[12.5px] text-ink/45">
                      No survivor-facing messages yet.
                    </p>
                  ) : (
                    support.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`rounded-xl px-4 py-3 ${
                          message.sender === "survivor" ? "bg-mist" : "bg-safe-teal/10"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-ink/40">
                          <span className="font-semibold text-ink/65">
                            {message.sender === "survivor" ? "Survivor" : message.senderName || "Case officer"}
                          </span>
                          <span>{formatDate(message.createdAt)}</span>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{message.body}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-4 flex items-start gap-2">
                  <textarea
                    value={officerMessage}
                    onChange={(event) => setOfficerMessage(event.target.value)}
                    rows={2}
                    maxLength={MESSAGE_MAX_LENGTH}
                    disabled={supportSaving}
                    placeholder="Send a safe update the survivor can read with their tracking code..."
                    className="flex-1 rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSendOfficerMessage}
                    disabled={!officerMessage.trim() || supportSaving}
                    className="flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-xl bg-midnight text-mist transition-transform hover:scale-105 disabled:opacity-30"
                    title="Send survivor-facing message"
                    aria-label="Send survivor-facing message"
                  >
                    {supportSaving ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  </button>
                </div>
              </section>

              <section>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">
                  Appointments and follow-up
                </p>
                <div className="mt-3 space-y-3">
                  {support.appointments.length === 0 ? (
                    <p className="rounded-xl bg-mist px-4 py-3 text-[12.5px] text-ink/45">
                      No appointments or follow-up dates scheduled yet.
                    </p>
                  ) : (
                    support.appointments.map((appointment) => (
                      <div key={appointment.id} className="rounded-xl border border-ink/8 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
                              <CalendarDays size={14} className="text-safe-teal-deep" />
                              {appointment.serviceName}
                            </p>
                            <p className="mt-1 text-[12px] text-ink/45">
                              {formatDate(appointment.scheduledFor)}
                            </p>
                            <p className="mt-1 text-[12px] text-ink/45">{appointment.location}</p>
                          </div>
                          <select
                            value={appointment.status}
                            onChange={(event) =>
                              handleAppointmentStatus(
                                appointment.id,
                                event.target.value as CaseAppointmentStatus,
                              )
                            }
                            disabled={supportSaving}
                            className="rounded-full border border-ink/12 bg-white px-3 py-1.5 text-[12px] font-semibold text-midnight focus:border-dawn-gold focus:outline-none"
                          >
                            {appointmentStatuses.map((status) => (
                              <option key={status} value={status}>
                                {appointmentStatusLabels[status]}
                              </option>
                            ))}
                          </select>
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

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input
                    value={appointmentForm.serviceName}
                    onChange={(event) =>
                      setAppointmentForm((current) => ({ ...current, serviceName: event.target.value }))
                    }
                    list="case-service-options"
                    maxLength={120}
                    placeholder="Service or follow-up name"
                    className="rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
                  />
                  <input
                    type="datetime-local"
                    value={appointmentForm.scheduledFor}
                    onChange={(event) =>
                      setAppointmentForm((current) => ({ ...current, scheduledFor: event.target.value }))
                    }
                    className="rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight focus:border-dawn-gold focus:outline-none"
                  />
                  <input
                    value={appointmentForm.location}
                    onChange={(event) =>
                      setAppointmentForm((current) => ({ ...current, location: event.target.value }))
                    }
                    maxLength={160}
                    placeholder="Safe location or contact method"
                    className="rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleScheduleAppointment}
                    disabled={
                      !appointmentForm.serviceName.trim() ||
                      !appointmentForm.scheduledFor ||
                      !appointmentForm.location.trim() ||
                      supportSaving
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-midnight px-4 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.01] disabled:opacity-40"
                  >
                    {supportSaving ? <Loader2 size={15} className="animate-spin" /> : <CalendarDays size={15} />}
                    Schedule follow-up
                  </button>
                  <textarea
                    value={appointmentForm.notes}
                    onChange={(event) =>
                      setAppointmentForm((current) => ({ ...current, notes: event.target.value }))
                    }
                    rows={2}
                    maxLength={APPOINTMENT_NOTES_MAX_LENGTH}
                    placeholder="Safe notes or preparation details..."
                    className="rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none md:col-span-2"
                  />
                  <datalist id="case-service-options">
                    {services.map((service) => (
                      <option key={service.id} value={service.name} />
                    ))}
                    {referrals.map((referral) => (
                      <option key={referral.id} value={referral.serviceName} />
                    ))}
                  </datalist>
                </div>
              </section>

              <section>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">
                  Survivor confirmations and requests
                </p>
                <div className="mt-3 space-y-3">
                  {support.actions.length === 0 ? (
                    <p className="rounded-xl bg-mist px-4 py-3 text-[12.5px] text-ink/45">
                      No support confirmations, complaints, or reopening requests yet.
                    </p>
                  ) : (
                    support.actions.map((action) => (
                      <div key={action.id} className="rounded-xl border border-ink/8 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
                              <CheckCircle2 size={14} className="text-dawn-coral" />
                              {survivorActionLabels[action.type]}
                            </p>
                            <p className="mt-1 text-[12px] text-ink/40">
                              Sent {formatDate(action.createdAt)}
                            </p>
                          </div>
                          <select
                            value={action.status}
                            onChange={(event) =>
                              handleSurvivorActionStatus(
                                action.id,
                                event.target.value as SurvivorActionStatus,
                              )
                            }
                            disabled={supportSaving}
                            className="rounded-full border border-ink/12 bg-white px-3 py-1.5 text-[12px] font-semibold text-midnight focus:border-dawn-gold focus:outline-none"
                          >
                            {survivorActionStatuses.map((status) => (
                              <option key={status} value={status}>
                                {survivorActionStatusLabels[status]}
                              </option>
                            ))}
                          </select>
                        </div>
                        {action.body && (
                          <p className="mt-3 rounded-xl bg-mist px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink/60">
                            {action.body}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <p className="text-[13px] font-semibold text-midnight">Update status</p>
            <div className="mt-4 space-y-2">
              {stageOrder.map((stage) => (
                <button
                  key={stage}
                  type="button"
                  disabled={saving}
                  onClick={() => handleStageChange(stage)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-[13px] font-medium transition-colors ${
                    record.stage === stage
                      ? "border-midnight bg-midnight text-mist"
                      : "border-ink/10 bg-white text-ink/60 hover:border-ink/25"
                  }`}
                >
                  {stageLabels[stage]}
                  {record.stage === stage && <span className="text-[11px] opacity-70">Current</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <p className="text-[13px] font-semibold text-midnight">Assigned officer</p>
            {officer ? (
              <div className="mt-3 flex items-center gap-2.5">
                <OfficerAvatar initials={officer.initials} color={officer.color} size={32} />
                <div>
                  <p className="text-[13px] font-semibold text-midnight">{officer.name}</p>
                  <p className="text-[11.5px] text-ink/40">{officer.region}</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[12.5px] text-ink/35">Not yet assigned.</p>
            )}
            {canManageAssignments ? (
              <select
                value={record.assignedOfficerId ?? ""}
                onChange={(event) => handleAssign(event.target.value)}
                disabled={saving}
                className="mt-4 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight focus:border-dawn-gold focus:outline-none"
              >
                <option value="">Unassigned</option>
                {officers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.region}
                  </option>
                ))}
              </select>
            ) : (
              <p className="mt-4 rounded-xl bg-mist px-4 py-3 text-[12.5px] leading-relaxed text-ink/45">
                Case assignment is managed by an admin or super admin.
              </p>
            )}
          </div>

          {canDownloadReport && (
            <div className="rounded-[22px] border border-ink/8 bg-white p-6">
              <p className="text-[13px] font-semibold text-midnight">Download report</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink/45">
                Export this case record for secure administrative review.
              </p>
              <a
                href={`/api/reports/${encodeURIComponent(record.code)}/download`}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-midnight px-4 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.01]"
              >
                <Download size={15} />
                Download case report
              </a>
            </div>
          )}

          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <p className="text-[13px] font-semibold text-midnight">Tracking code</p>
            <p className="mt-3 rounded-xl bg-mist px-4 py-3 text-center font-mono text-[15px] font-semibold tracking-widest text-midnight">
              {record.code}
            </p>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink/40">
              This is the same code the reporter uses on the public Track Case page to check their status.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

function Field({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/35">{label}</p>
      <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-ink/70">
        {Icon && <Icon size={13} className="text-ink/35" />}
        {value}
      </p>
    </div>
  );
}
