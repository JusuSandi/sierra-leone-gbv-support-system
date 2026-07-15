"use client";

import { use, useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, MapPin, Send, ShieldAlert } from "lucide-react";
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
import { listOfficers, type Officer } from "@/lib/officers";
import {
  ageRangeOptions,
  genderOptions,
  relationshipOptions,
  supportOptions,
  timeframeOptions,
} from "@/components/forms/report/types";

function labelFrom(options: { value: string; label: string }[], value: string) {
  return options.find((option) => option.value === value)?.label ?? (value || "Not specified");
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function CaseDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const [caseRecord, setCaseRecord] = useState<StoredCase | null | undefined>(undefined);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([findCase(code), listOfficers()])
      .then(([record, users]) => {
        if (!active) return;
        setCaseRecord(record);
        setOfficers(users);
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
                placeholder="Log an update, a call outcome, or a referral made..."
                className="flex-1 rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddNote}
                disabled={!note.trim() || saving}
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-midnight text-mist transition-transform hover:scale-105 disabled:opacity-30"
              >
                <Send size={15} />
              </button>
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
          </div>

          <div className="rounded-[22px] border border-ink/8 bg-white p-6">
            <p className="text-[13px] font-semibold text-midnight">Tracking code</p>
            <p className="mt-3 rounded-xl bg-mist px-4 py-3 text-center font-mono text-[15px] font-semibold tracking-[0.1em] text-midnight">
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
