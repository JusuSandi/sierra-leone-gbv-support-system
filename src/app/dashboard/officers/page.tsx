"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, MapPin, Plus } from "lucide-react";
import { OfficerAvatar } from "@/components/dashboard/Badges";
import { Topbar } from "@/components/dashboard/Topbar";
import { listCases, type StoredCase } from "@/lib/case-store";
import { createOfficer, getCurrentUser, listOfficers, roleLabels, type Officer, type SessionUser } from "@/lib/officers";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  region: "",
};

export default function OfficersPage() {
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [cases, setCases] = useState<StoredCase[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    refresh()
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

  const isAdmin = currentUser?.role === "superadmin" || currentUser?.role === "admin";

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
                  Create a login account with the officer's name, email, and password.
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
              />
              <Field
                label="Email"
                type="email"
                value={form.email}
                onChange={(value) => setForm((current) => ({ ...current, email: value }))}
                placeholder="officer@example.com"
                required
              />
              <Field
                label="Password"
                type="password"
                value={form.password}
                onChange={(value) => setForm((current) => ({ ...current, password: value }))}
                placeholder="Minimum 6 characters"
                required
              />
              <Field
                label="Region"
                value={form.region}
                onChange={(value) => setForm((current) => ({ ...current, region: value }))}
                placeholder="National"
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

        {loading ? (
          <div className="h-44 animate-pulse rounded-2xl bg-ink/5" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {officers.map((officer) => {
              const counts = caseCounts.get(officer.id) ?? { assigned: 0, open: 0 };
              return (
                <div key={officer.id} className="rounded-[22px] border border-ink/8 bg-white p-6">
                  <div className="flex items-center gap-3">
                    <OfficerAvatar initials={officer.initials} color={officer.color} size={44} />
                    <div>
                      <p className="text-[14.5px] font-semibold text-midnight">{officer.name}</p>
                      <p className="text-[12px] text-ink/45">{roleLabels[officer.role]}</p>
                    </div>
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
      />
    </label>
  );
}
