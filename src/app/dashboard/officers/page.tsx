"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, MapPin, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";
import { OfficerAvatar } from "@/components/dashboard/Badges";
import { Topbar } from "@/components/dashboard/Topbar";
import { listCases, type StoredCase } from "@/lib/case-store";
import {
  createOfficer,
  deleteOfficer,
  getCurrentUser,
  listOfficers,
  roleLabels,
  updateOfficer,
  type Officer,
  type OfficerRole,
  type SessionUser,
} from "@/lib/officers";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  region: "",
};

const emptyEditForm = {
  name: "",
  email: "",
  password: "",
  region: "",
  role: "case-manager" as OfficerRole,
};

const roleOptions: { value: OfficerRole; label: string }[] = [
  { value: "case-manager", label: roleLabels["case-manager"] },
  { value: "admin", label: roleLabels.admin },
  { value: "superadmin", label: roleLabels.superadmin },
];

export default function OfficersPage() {
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [cases, setCases] = useState<StoredCase[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [editingOfficerId, setEditingOfficerId] = useState<string | null>(null);
  const [workingOfficerId, setWorkingOfficerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const caseCounts = useMemo(() => {
    const counts = new Map<string, { assigned: number; open: number }>();
    for (const item of cases) {
      if (!item.assignedOfficerId) continue;
      const current = counts.get(item.assignedOfficerId) ?? { assigned: 0, open: 0 };
      current.assigned += 1;
      if (item.stage !== "resolved") current.open += 1;
      counts.set(item.assignedOfficerId, current);
    }
    return counts;
  }, [cases]);

  const refresh = async () => {
    const [session, users, caseItems] = await Promise.all([getCurrentUser(), listOfficers(), listCases()]);
    setCurrentUser(session);
    setOfficers(users);
    setCases(caseItems);
  };

  useEffect(() => {
    let active = true;
    Promise.all([getCurrentUser(), listOfficers(), listCases()])
      .then(([session, users, caseItems]) => {
        if (!active) return;
        setCurrentUser(session);
        setOfficers(users);
        setCases(caseItems);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load officers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const created = await createOfficer(form);
      setForm(emptyForm);
      setSuccess(`${created.name} can now sign in with the email and password you set.`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create this officer.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (officer: Officer) => {
    setError("");
    setSuccess("");
    setEditingOfficerId(officer.id);
    setEditForm({
      name: officer.name,
      email: officer.email,
      password: "",
      region: officer.region,
      role: officer.role,
    });
  };

  const cancelEdit = () => {
    setEditingOfficerId(null);
    setEditForm(emptyEditForm);
  };

  const handleUpdate = async (event: FormEvent, officer: Officer) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setWorkingOfficerId(officer.id);

    try {
      const updated = await updateOfficer(officer.id, editForm);
      setSuccess(`${updated.name} was updated successfully.`);
      cancelEdit();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update this official.");
    } finally {
      setWorkingOfficerId(null);
    }
  };

  const handleDelete = async (officer: Officer) => {
    const confirmed = window.confirm(
      `Delete ${officer.name} from active officials? Their login will be disabled, but historical case records will remain.`,
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setWorkingOfficerId(officer.id);

    try {
      await deleteOfficer(officer.id);
      setSuccess(`${officer.name} was removed from active officials.`);
      if (editingOfficerId === officer.id) cancelEdit();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete this official.");
    } finally {
      setWorkingOfficerId(null);
    }
  };

  const isAdmin = currentUser?.role === "superadmin" || currentUser?.role === "admin";
  const canManageOfficials = currentUser?.role === "superadmin";

  const filteredOfficers = useMemo(() => {
    if (!searchQuery.trim()) return officers;
    const query = searchQuery.toLowerCase().trim();
    return officers.filter((officer) => {
      return (
        officer.name.toLowerCase().includes(query) ||
        officer.email.toLowerCase().includes(query) ||
        officer.region.toLowerCase().includes(query) ||
        roleLabels[officer.role].toLowerCase().includes(query)
      );
    });
  }, [officers, searchQuery]);

  return (
    <>
      <Topbar title="Officers" subtitle="Everyone with access to the Safe Path case console" />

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

        {isAdmin && (
          <form onSubmit={handleSubmit} className="rounded-[22px] border border-ink/8 bg-white p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[13px] font-semibold text-midnight">Add case manager</p>
                <p className="mt-0.5 text-[12px] text-ink/40">
                  Create a login account with the officer&apos;s name, email, and password.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-5 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.02] disabled:opacity-50 sm:mt-0"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                Add officer
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
              <Field
                label="Full name"
                value={form.name}
                onChange={(value) => setForm((current) => ({ ...current, name: value }))}
                placeholder="Officer name"
                required
                minLength={2}
                maxLength={80}
              />
              <Field
                label="Email"
                type="email"
                value={form.email}
                onChange={(value) => setForm((current) => ({ ...current, email: value }))}
                placeholder="officer@example.com"
                required
                maxLength={254}
              />
              <Field
                label="Password"
                type="password"
                value={form.password}
                onChange={(value) => setForm((current) => ({ ...current, password: value }))}
                placeholder="Minimum 6 characters"
                required
                minLength={6}
                maxLength={128}
              />
              <Field
                label="Region"
                value={form.region}
                onChange={(value) => setForm((current) => ({ ...current, region: value }))}
                placeholder="National"
                maxLength={80}
              />
            </div>
          </form>
        )}

        {!loading && !isAdmin && (
          <div className="flex items-start gap-3 rounded-[18px] border border-dawn-gold/25 bg-dawn-gold/10 p-4">
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-[#a3661f]" />
            <p className="text-[13px] leading-relaxed text-[#8a571c]">
              Only the central admin can create new case manager accounts. You can still view active officers.
            </p>
          </div>
        )}

        {!loading && officers.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, email, region, or role..."
                className="w-full rounded-xl border border-ink/10 bg-white py-2.5 pl-10 pr-4 text-[13px] text-midnight placeholder:text-ink/35 focus:border-dawn-gold focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/30 transition-colors hover:text-ink/60"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            {searchQuery && (
              <p className="text-[12.5px] text-ink/45">
                {filteredOfficers.length} of {officers.length} officer{officers.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        )}

        {loading ? (
          <div className="h-44 animate-pulse rounded-2xl bg-ink/5" />
        ) : filteredOfficers.length === 0 && searchQuery ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-ink/8 bg-white py-16 text-ink/40">
            <Search size={28} className="mb-3 text-ink/20" />
            <p className="text-[14px] font-medium text-ink/55">No officers found</p>
            <p className="mt-1 text-[12.5px]">Try a different search term.</p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-4 rounded-full bg-midnight/8 px-4 py-2 text-[12.5px] font-medium text-midnight transition-colors hover:bg-midnight/12"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredOfficers.map((officer) => {
              const counts = caseCounts.get(officer.id) ?? { assigned: 0, open: 0 };
              const isEditing = editingOfficerId === officer.id;
              const isWorking = workingOfficerId === officer.id;
              const isCurrentUser = currentUser?.id === officer.id;
              return (
                <div key={officer.id} className="rounded-[22px] border border-ink/8 bg-white p-6">
                  {isEditing ? (
                    <form onSubmit={(event) => handleUpdate(event, officer)} className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <OfficerAvatar initials={officer.initials} color={officer.color} size={44} />
                          <div className="min-w-0">
                            <p className="truncate text-[14.5px] font-semibold text-midnight">Edit official</p>
                            <p className="truncate text-[12px] text-ink/45">{officer.email}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          disabled={isWorking}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink/45 transition-colors hover:border-ink/20 hover:text-midnight disabled:opacity-45"
                          aria-label="Cancel edit"
                          title="Cancel edit"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <Field
                          label="Full name"
                          value={editForm.name}
                          onChange={(value) => setEditForm((current) => ({ ...current, name: value }))}
                          required
                          minLength={2}
                          maxLength={80}
                        />
                        <Field
                          label="Email"
                          type="email"
                          value={editForm.email}
                          onChange={(value) => setEditForm((current) => ({ ...current, email: value }))}
                          required
                          maxLength={254}
                        />
                        <Field
                          label="Password"
                          type="password"
                          value={editForm.password}
                          onChange={(value) => setEditForm((current) => ({ ...current, password: value }))}
                          placeholder="Leave blank to keep current"
                          minLength={6}
                          maxLength={128}
                        />
                        <Field
                          label="Region"
                          value={editForm.region}
                          onChange={(value) => setEditForm((current) => ({ ...current, region: value }))}
                          placeholder="National"
                          maxLength={80}
                        />
                        <SelectField
                          label="Role"
                          value={editForm.role}
                          onChange={(value) => setEditForm((current) => ({ ...current, role: value }))}
                          options={roleOptions}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isWorking}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-midnight px-4 py-2.5 text-[13px] font-semibold text-mist transition-transform hover:scale-[1.01] disabled:opacity-50"
                      >
                        {isWorking ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                        Save changes
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <OfficerAvatar initials={officer.initials} color={officer.color} size={44} />
                          <div className="min-w-0">
                            <p className="truncate text-[14.5px] font-semibold text-midnight">{officer.name}</p>
                            <p className="text-[12px] text-ink/45">{roleLabels[officer.role]}</p>
                          </div>
                        </div>

                        {canManageOfficials &&
                          (isCurrentUser ? (
                            <span className="shrink-0 rounded-full bg-ink/6 px-2.5 py-1 text-[11px] font-semibold text-ink/45">
                              Current account
                            </span>
                          ) : (
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => startEdit(officer)}
                                disabled={Boolean(workingOfficerId)}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/45 transition-colors hover:border-dawn-gold/40 hover:text-midnight disabled:opacity-45"
                                aria-label={`Edit ${officer.name}`}
                                title="Edit official"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(officer)}
                                disabled={Boolean(workingOfficerId)}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-alert/15 text-alert transition-colors hover:bg-alert/8 disabled:opacity-45"
                                aria-label={`Delete ${officer.name}`}
                                title="Delete official"
                              >
                                {isWorking ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                              </button>
                            </div>
                          ))}
                      </div>
                      <p className="mt-4 flex items-center gap-1.5 text-[12.5px] text-ink/50">
                        <MapPin size={13} /> {officer.region}
                      </p>
                      <p className="mt-1 text-[12px] text-ink/35">{officer.email}</p>
                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/8 pt-4">
                        <div>
                          <p className="font-display text-[20px] font-semibold text-midnight">{counts.assigned}</p>
                          <p className="text-[11.5px] text-ink/40">Assigned cases</p>
                        </div>
                        <div>
                          <p className="font-display text-[20px] font-semibold text-midnight">{counts.open}</p>
                          <p className="text-[11.5px] text-ink/40">Currently open</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  minLength,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: OfficerRole;
  onChange: (value: OfficerRole) => void;
  options: { value: OfficerRole; label: string }[];
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as OfficerRole)}
        className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight focus:border-dawn-gold focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
