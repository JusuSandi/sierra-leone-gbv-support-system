"use client";

import { useEffect, useMemo, useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserCog,
  Users,
} from "lucide-react";
import { OfficerAvatar } from "@/components/dashboard/Badges";
import { Topbar } from "@/components/dashboard/Topbar";
import { getDashboardStats, type DashboardStats } from "@/lib/dashboard-data";
import { getCurrentUser, listOfficers, roleLabels, type Officer, type SessionUser } from "@/lib/officers";
import {
  getSystemSettings,
  updateSystemSettings,
  type SystemSettingsInput,
} from "@/lib/system-settings";
import type { SystemSettings } from "@/types";

const defaultDraft: SystemSettingsInput = {
  organizationName: "Safe Path Sierra Leone",
  defaultRegion: "National",
  emergencyContactEmail: "",
  emergencyHotline: "117",
  caseSlaHours: 24,
  retentionYears: 7,
  allowCaseManagerAssignments: true,
  requireResolutionNotes: true,
  notifyAdminsOnUrgentCases: true,
  showServiceDirectory: true,
  maintenanceMode: false,
};

function toDraft(settings: SystemSettings): SystemSettingsInput {
  return {
    organizationName: settings.organizationName,
    defaultRegion: settings.defaultRegion,
    emergencyContactEmail: settings.emergencyContactEmail,
    emergencyHotline: settings.emergencyHotline,
    caseSlaHours: settings.caseSlaHours,
    retentionYears: settings.retentionYears,
    allowCaseManagerAssignments: settings.allowCaseManagerAssignments,
    requireResolutionNotes: settings.requireResolutionNotes,
    notifyAdminsOnUrgentCases: settings.notifyAdminsOnUrgentCases,
    showServiceDirectory: settings.showServiceDirectory,
    maintenanceMode: settings.maintenanceMode,
  };
}

export default function DashboardSettingsPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [draft, setDraft] = useState<SystemSettingsInput>(defaultDraft);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getCurrentUser(), getSystemSettings(), getDashboardStats(), listOfficers()])
      .then(([currentUser, nextSettings, nextStats, nextOfficers]) => {
        if (!active) return;
        setUser(currentUser);
        setSettings(nextSettings);
        setDraft(toDraft(nextSettings));
        setStats(nextStats);
        setOfficers(nextOfficers);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const isSuperAdmin = user?.role === "superadmin";
  const activeAdmins = useMemo(
    () => officers.filter((officer) => officer.role === "superadmin" || officer.role === "admin").length,
    [officers],
  );
  const caseManagers = useMemo(
    () => officers.filter((officer) => officer.role === "case-manager").length,
    [officers],
  );
  const hasChanges = settings ? JSON.stringify(draft) !== JSON.stringify(toDraft(settings)) : false;

  const updateDraft = <K extends keyof SystemSettingsInput>(key: K, value: SystemSettingsInput[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isSuperAdmin) return;

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const updated = await updateSystemSettings(draft);
      setSettings(updated);
      setDraft(toDraft(updated));
      setSuccess("Settings saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const resetDraft = () => {
    if (settings) setDraft(toDraft(settings));
  };

  const downloadSnapshot = () => {
    if (!settings) return;

    const payload = {
      generatedAt: new Date().toISOString(),
      organization: settings.organizationName,
      settings,
      summary: stats
        ? {
            totalCases: stats.totalCases,
            openCases: stats.openCases,
            urgentCases: stats.urgentCases,
            resolvedCases: stats.resolvedCases,
            totalQueries: stats.totalQueries,
            openQueries: stats.openQueries,
            activeOfficials: officers.length,
          }
        : null,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `safe-path-settings-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Topbar
        title="Settings"
        subtitle="Super admin controls for access, security, data, and operating defaults"
      />

      <div className="container-page space-y-5 py-8">
        {error && (
          <p className="rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-xl border border-safe-teal/20 bg-safe-teal/10 px-4 py-3 text-[13px] text-safe-teal-deep">
            {success}
          </p>
        )}
        {!loading && !isSuperAdmin && (
          <div className="flex items-start gap-3 rounded-[18px] border border-dawn-gold/25 bg-dawn-gold/10 p-4">
            <Lock size={17} className="mt-0.5 shrink-0 text-[#a3661f]" />
            <p className="text-[13px] leading-relaxed text-[#8a571c]">
              Only a super admin can update system settings. Your account can still review the current configuration.
            </p>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="h-[520px] animate-pulse rounded-[22px] bg-ink/5 xl:col-span-2" />
            <div className="h-[520px] animate-pulse rounded-[22px] bg-ink/5" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="space-y-4 xl:col-span-2">
              <section className="rounded-[22px] border border-ink/8 bg-white p-6">
                <SectionHeader
                  icon={SlidersHorizontal}
                  title="Operating Defaults"
                  eyebrow="System profile"
                  action={
                    <StatusPill
                      tone={draft.maintenanceMode ? "alert" : "teal"}
                      label={draft.maintenanceMode ? "Maintenance on" : "Operational"}
                    />
                  }
                />

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field
                    label="Organization name"
                    value={draft.organizationName}
                    onChange={(value) => updateDraft("organizationName", value)}
                    disabled={!isSuperAdmin || saving}
                    required
                  />
                  <Field
                    label="Default region"
                    value={draft.defaultRegion}
                    onChange={(value) => updateDraft("defaultRegion", value)}
                    disabled={!isSuperAdmin || saving}
                    required
                  />
                  <Field
                    label="Emergency contact email"
                    type="email"
                    value={draft.emergencyContactEmail}
                    onChange={(value) => updateDraft("emergencyContactEmail", value)}
                    disabled={!isSuperAdmin || saving}
                    placeholder="response@example.org"
                  />
                  <Field
                    label="Emergency hotline"
                    value={draft.emergencyHotline}
                    onChange={(value) => updateDraft("emergencyHotline", value)}
                    disabled={!isSuperAdmin || saving}
                    placeholder="117 or local emergency line"
                  />
                  <NumberField
                    label="Urgent review target"
                    suffix="hours"
                    min={1}
                    max={168}
                    value={draft.caseSlaHours}
                    onChange={(value) => updateDraft("caseSlaHours", value)}
                    disabled={!isSuperAdmin || saving}
                  />
                  <NumberField
                    label="Data retention period"
                    suffix="years"
                    min={1}
                    max={25}
                    value={draft.retentionYears}
                    onChange={(value) => updateDraft("retentionYears", value)}
                    disabled={!isSuperAdmin || saving}
                  />
                </div>
              </section>

              <section className="rounded-[22px] border border-ink/8 bg-white p-6">
                <SectionHeader icon={ShieldCheck} title="Security & Workflow" eyebrow="Controls" />

                <div className="mt-5 divide-y divide-ink/6">
                  <ToggleRow
                    icon={Users}
                    title="Case manager assignments"
                    description="Allow officers to assign active case managers to reports."
                    checked={draft.allowCaseManagerAssignments}
                    onChange={(checked) => updateDraft("allowCaseManagerAssignments", checked)}
                    disabled={!isSuperAdmin || saving}
                  />
                  <ToggleRow
                    icon={KeyRound}
                    title="Resolution notes"
                    description="Require a case note before a case is marked resolved."
                    checked={draft.requireResolutionNotes}
                    onChange={(checked) => updateDraft("requireResolutionNotes", checked)}
                    disabled={!isSuperAdmin || saving}
                  />
                  <ToggleRow
                    icon={Bell}
                    title="Urgent case alerts"
                    description="Flag immediate-danger cases for admin attention."
                    checked={draft.notifyAdminsOnUrgentCases}
                    onChange={(checked) => updateDraft("notifyAdminsOnUrgentCases", checked)}
                    disabled={!isSuperAdmin || saving}
                  />
                  <ToggleRow
                    icon={HardDrive}
                    title="Service directory visibility"
                    description="Keep the support-service directory available to officers."
                    checked={draft.showServiceDirectory}
                    onChange={(checked) => updateDraft("showServiceDirectory", checked)}
                    disabled={!isSuperAdmin || saving}
                  />
                  <ToggleRow
                    icon={AlertTriangle}
                    title="Maintenance mode"
                    description="Temporarily pause new public report submissions during planned administration."
                    checked={draft.maintenanceMode}
                    onChange={(checked) => updateDraft("maintenanceMode", checked)}
                    disabled={!isSuperAdmin || saving}
                    tone="alert"
                  />
                </div>
              </section>

              <section className="rounded-[22px] border border-ink/8 bg-white p-6">
                <SectionHeader icon={Database} title="Data & Compliance" eyebrow="Live source" />

                <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                  <Metric label="Total cases" value={stats?.totalCases ?? 0} />
                  <Metric label="Open cases" value={stats?.openCases ?? 0} tone="gold" />
                  <Metric label="Urgent cases" value={stats?.urgentCases ?? 0} tone="alert" />
                  <Metric label="Open queries" value={stats?.openQueries ?? 0} tone="teal" />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                  <Assurance icon={CheckCircle2} label="HTTP-only sessions" value="Enabled" />
                  <Assurance icon={Database} label="Database mode" value="MongoDB live" />
                  <Assurance icon={ShieldCheck} label="Super admin guard" value="Enabled" />
                </div>
              </section>
            </div>

            <aside className="space-y-4">
              <section className="rounded-[22px] border border-ink/8 bg-white p-6">
                <SectionHeader icon={UserCog} title="Account" eyebrow="Signed in" />

                {user ? (
                  <div className="mt-5 flex items-center gap-3">
                    <OfficerAvatar initials={user.initials} color={user.color} size={50} />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-midnight">{user.name}</p>
                      <p className="truncate text-[12.5px] text-ink/45">{user.email}</p>
                      <p className="mt-1 text-[11.5px] font-semibold text-safe-teal-deep">
                        {roleLabels[user.role]}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 h-16 animate-pulse rounded-xl bg-ink/5" />
                )}

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Metric label="Admins" value={activeAdmins} compact />
                  <Metric label="Case managers" value={caseManagers} compact />
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <Link
                    href="/dashboard/officers"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-4 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.01]"
                  >
                    <Users size={15} />
                    Manage officials
                  </Link>
                  <Link
                    href="/dashboard/cases?assigned=unassigned"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/12 px-4 py-2.5 text-[13px] font-semibold text-midnight transition-colors hover:border-ink/25"
                  >
                    <Activity size={15} />
                    Review unassigned cases
                  </Link>
                </div>
              </section>

              <section className="rounded-[22px] border border-ink/8 bg-white p-6">
                <SectionHeader icon={Mail} title="Response Policy" eyebrow="Targets" />
                <div className="mt-5 space-y-3 text-[12.5px]">
                  <PolicyLine label="Urgent review" value={`${draft.caseSlaHours} hours`} />
                  <PolicyLine label="Default region" value={draft.defaultRegion || "National"} />
                  <PolicyLine label="Retention" value={`${draft.retentionYears} years`} />
                  <PolicyLine
                    label="Emergency contact"
                    value={draft.emergencyContactEmail || draft.emergencyHotline || "Not set"}
                  />
                </div>
              </section>

              <section className="rounded-[22px] border border-ink/8 bg-white p-6">
                <SectionHeader icon={Download} title="Administration" eyebrow="Actions" />
                <div className="mt-5 space-y-2">
                  <button
                    type="button"
                    onClick={downloadSnapshot}
                    disabled={!settings}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/12 px-4 py-2.5 text-[13px] font-semibold text-midnight transition-colors hover:border-ink/25 disabled:opacity-50"
                  >
                    <Download size={15} />
                    Export settings snapshot
                  </button>
                  <button
                    type="button"
                    onClick={resetDraft}
                    disabled={!hasChanges || saving}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/12 px-4 py-2.5 text-[13px] font-semibold text-midnight transition-colors hover:border-ink/25 disabled:opacity-50"
                  >
                    <RefreshCw size={15} />
                    Reset unsaved changes
                  </button>
                </div>

                <div className="mt-5 rounded-xl bg-mist p-3.5 text-[12px] leading-relaxed text-ink/50">
                  Last saved{" "}
                  <span className="font-semibold text-midnight">
                    {settings ? new Date(settings.updatedAt).toLocaleString() : "not yet"}
                  </span>
                </div>
              </section>

              <button
                type="submit"
                disabled={!isSuperAdmin || !hasChanges || saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-midnight px-5 py-3 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.01] disabled:opacity-50"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save settings
              </button>
            </aside>
          </form>
        )}
      </div>
    </>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  eyebrow,
  action,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  title: string;
  eyebrow: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mist text-midnight">
          <Icon size={16} />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/35">{eyebrow}</p>
          <h2 className="truncate text-[14px] font-semibold text-midnight">{title}</h2>
        </div>
      </div>
      {action}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  type = "text",
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none disabled:bg-ink/4 disabled:text-ink/45"
      />
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
  disabled,
  suffix,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  suffix: string;
  min: number;
  max: number;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">{label}</span>
      <span className="mt-2 flex overflow-hidden rounded-xl border border-ink/12 bg-white focus-within:border-dawn-gold">
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          disabled={disabled}
          className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-[13px] text-midnight focus:outline-none disabled:bg-ink/4 disabled:text-ink/45"
        />
        <span className="flex items-center border-l border-ink/8 bg-mist px-3 text-[12px] font-semibold text-ink/40">
          {suffix}
        </span>
      </span>
    </label>
  );
}

function ToggleRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
  disabled,
  tone = "default",
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  tone?: "default" | "alert";
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            tone === "alert" ? "bg-alert/8 text-alert" : "bg-mist text-midnight"
          }`}
        >
          <Icon size={15} />
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-semibold text-midnight">{title}</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-ink/45">{description}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        disabled={disabled}
        aria-pressed={checked}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-45 ${
          checked ? "bg-safe-teal" : "bg-ink/15"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

function Metric({
  label,
  value,
  tone = "default",
  compact = false,
}: {
  label: string;
  value: number;
  tone?: "default" | "gold" | "teal" | "alert";
  compact?: boolean;
}) {
  const tones = {
    default: "bg-mist text-midnight",
    gold: "bg-dawn-gold/15 text-[#8a571c]",
    teal: "bg-safe-teal/10 text-safe-teal-deep",
    alert: "bg-alert/8 text-alert",
  };

  return (
    <div className={`rounded-[16px] ${tones[tone]} ${compact ? "p-3" : "p-4"}`}>
      <p className={`${compact ? "text-[18px]" : "text-[22px]"} font-display font-semibold leading-none`}>
        {value}
      </p>
      <p className="mt-1.5 text-[11.5px] font-medium opacity-70">{label}</p>
    </div>
  );
}

function Assurance({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-ink/8 px-3.5 py-3">
      <Icon size={15} className="shrink-0 text-safe-teal-deep" />
      <div className="min-w-0">
        <p className="truncate text-[12px] font-semibold text-midnight">{label}</p>
        <p className="truncate text-[11.5px] text-ink/40">{value}</p>
      </div>
    </div>
  );
}

function StatusPill({ label, tone }: { label: string; tone: "teal" | "alert" }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        tone === "teal" ? "bg-safe-teal/10 text-safe-teal-deep" : "bg-alert/8 text-alert"
      }`}
    >
      {label}
    </span>
  );
}

function PolicyLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-mist px-3.5 py-2.5">
      <span className="text-ink/45">{label}</span>
      <span className="max-w-[150px] truncate font-semibold text-midnight">{value}</span>
    </div>
  );
}
