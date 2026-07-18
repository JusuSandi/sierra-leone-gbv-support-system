"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { categoryLabels, type ServiceCategory } from "@/components/assistance/data";
import { getCurrentUser, type SessionUser } from "@/lib/officers";
import {
  deleteService,
  listServices,
  updateService,
  type ServiceInput,
  type SupportService,
} from "@/lib/services";
import { getSystemSettings } from "@/lib/system-settings";

const categories: (ServiceCategory | "all")[] = ["all", "medical", "legal", "psychosocial", "shelter"];
const categoryOptions: { value: ServiceCategory; label: string }[] = [
  { value: "medical", label: categoryLabels.medical },
  { value: "legal", label: categoryLabels.legal },
  { value: "psychosocial", label: categoryLabels.psychosocial },
  { value: "shelter", label: categoryLabels.shelter },
];

const emptyEditForm = {
  name: "",
  category: "medical" as ServiceCategory,
  region: "",
  latitude: "",
  longitude: "",
  description: "",
  hours: "",
  contact: "",
  walkInAllowed: false,
};

type ServiceEditForm = typeof emptyEditForm;

function serviceToForm(service: SupportService): ServiceEditForm {
  return {
    name: service.name,
    category: service.category,
    region: service.region,
    latitude: String(service.latitude),
    longitude: String(service.longitude),
    description: service.description,
    hours: service.hours,
    contact: service.contact,
    walkInAllowed: service.walkInAllowed,
  };
}

function toServiceInput(form: ServiceEditForm): ServiceInput | null {
  const latitude = Number(form.latitude);
  const longitude = Number(form.longitude);

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) return null;
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) return null;

  return {
    name: form.name.trim(),
    category: form.category,
    region: form.region.trim(),
    latitude,
    longitude,
    description: form.description.trim(),
    hours: form.hours.trim(),
    contact: form.contact.trim(),
    walkInAllowed: form.walkInAllowed,
  };
}

export default function DashboardServicesPage() {
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [category, setCategory] = useState<ServiceCategory | "all">("all");
  const [services, setServices] = useState<SupportService[]>([]);
  const [directoryVisible, setDirectoryVisible] = useState(true);
  const [loading, setLoading] = useState(true);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [workingServiceId, setWorkingServiceId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ServiceEditForm>(emptyEditForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const entries = useMemo(
    () => (category === "all" ? services : services.filter((service) => service.category === category)),
    [category, services],
  );
  const canManageServices = currentUser?.role === "superadmin";
  const showDirectory = directoryVisible || canManageServices;

  useEffect(() => {
    let active = true;

    Promise.all([getCurrentUser(), getSystemSettings(), listServices()])
      .then(([session, settings, serviceItems]) => {
        if (!active) return;
        setCurrentUser(session);
        setDirectoryVisible(settings.showServiceDirectory);
        setServices(serviceItems);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load services.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const startEdit = (service: SupportService) => {
    setError("");
    setSuccess("");
    setEditingServiceId(service.id);
    setEditForm(serviceToForm(service));
  };

  const cancelEdit = () => {
    setEditingServiceId(null);
    setEditForm(emptyEditForm);
  };

  const handleUpdate = async (event: FormEvent, service: SupportService) => {
    event.preventDefault();
    const input = toServiceInput(editForm);
    if (!input) {
      setError("Enter valid latitude and longitude values.");
      return;
    }

    setError("");
    setSuccess("");
    setWorkingServiceId(service.id);

    try {
      const updated = await updateService(service.id, input);
      setServices((current) => current.map((item) => (item.id === service.id ? updated : item)));
      setSuccess(`${updated.name} was updated successfully.`);
      cancelEdit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update this service.");
    } finally {
      setWorkingServiceId(null);
    }
  };

  const handleDelete = async (service: SupportService) => {
    const confirmed = window.confirm(
      `Delete ${service.name} from the service directory? Existing referral history will keep the saved service name.`,
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setWorkingServiceId(service.id);

    try {
      await deleteService(service.id);
      setServices((current) => current.filter((item) => item.id !== service.id));
      if (editingServiceId === service.id) cancelEdit();
      setSuccess(`${service.name} was removed from the service directory.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete this service.");
    } finally {
      setWorkingServiceId(null);
    }
  };

  return (
    <>
      <Topbar
        title="Services"
        subtitle="Referral partners officers can direct survivors to for support"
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

        {loading ? (
          <div className="h-44 animate-pulse rounded-2xl bg-ink/5" />
        ) : !showDirectory ? (
          <div className="flex items-start gap-3 rounded-[20px] border border-dawn-gold/25 bg-dawn-gold/10 p-5">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[#a3661f]" />
            <div>
              <p className="text-[14px] font-semibold text-[#8a571c]">Service directory hidden</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#8a571c]/80">
                A super admin has turned off officer access to the service directory in Settings.
              </p>
            </div>
          </div>
        ) : (
          <>
            {!directoryVisible && canManageServices && (
              <div className="flex items-start gap-3 rounded-[20px] border border-dawn-gold/25 bg-dawn-gold/10 p-5">
                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[#a3661f]" />
                <div>
                  <p className="text-[14px] font-semibold text-[#8a571c]">Directory hidden for officers</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#8a571c]/80">
                    You can still manage services because your account is a super admin.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                    category === c
                      ? "border-midnight bg-midnight text-mist"
                      : "border-ink/12 bg-white text-ink/55 hover:border-ink/25"
                  }`}
                >
                  {c === "all" ? "All services" : categoryLabels[c]}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {entries.map((service) => {
                const isEditing = editingServiceId === service.id;
                const isWorking = workingServiceId === service.id;

                return (
                  <div key={service.id} className="rounded-[20px] border border-ink/8 bg-white p-5">
                    {isEditing ? (
                      <form onSubmit={(event) => handleUpdate(event, service)} className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[14px] font-semibold text-midnight">Edit service</p>
                            <p className="mt-0.5 text-[12px] text-ink/40">{service.name}</p>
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
                            label="Service name"
                            value={editForm.name}
                            onChange={(value) => setEditForm((current) => ({ ...current, name: value }))}
                            required
                            minLength={2}
                            maxLength={120}
                          />
                          <SelectField
                            label="Category"
                            value={editForm.category}
                            onChange={(value) => setEditForm((current) => ({ ...current, category: value }))}
                          />
                          <Field
                            label="Region"
                            value={editForm.region}
                            onChange={(value) => setEditForm((current) => ({ ...current, region: value }))}
                            required
                            minLength={2}
                            maxLength={80}
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <Field
                              label="Latitude"
                              type="number"
                              value={editForm.latitude}
                              onChange={(value) => setEditForm((current) => ({ ...current, latitude: value }))}
                              required
                              min="-90"
                              max="90"
                              step="0.0001"
                            />
                            <Field
                              label="Longitude"
                              type="number"
                              value={editForm.longitude}
                              onChange={(value) => setEditForm((current) => ({ ...current, longitude: value }))}
                              required
                              min="-180"
                              max="180"
                              step="0.0001"
                            />
                          </div>
                          <TextAreaField
                            label="Description"
                            value={editForm.description}
                            onChange={(value) => setEditForm((current) => ({ ...current, description: value }))}
                            required
                            minLength={10}
                            maxLength={500}
                          />
                          <Field
                            label="Hours"
                            value={editForm.hours}
                            onChange={(value) => setEditForm((current) => ({ ...current, hours: value }))}
                            required
                            minLength={2}
                            maxLength={120}
                          />
                          <Field
                            label="Contact"
                            value={editForm.contact}
                            onChange={(value) => setEditForm((current) => ({ ...current, contact: value }))}
                            required
                            minLength={2}
                            maxLength={160}
                          />
                          <label className="flex items-center gap-2 rounded-xl border border-ink/10 px-3.5 py-2.5 text-[12.5px] font-medium text-ink/60">
                            <input
                              type="checkbox"
                              checked={editForm.walkInAllowed}
                              onChange={(event) =>
                                setEditForm((current) => ({ ...current, walkInAllowed: event.target.checked }))
                              }
                              className="h-4 w-4 accent-dawn-gold"
                            />
                            Walk ins allowed
                          </label>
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
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[14px] font-semibold leading-snug text-midnight">{service.name}</p>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="rounded-full bg-mist px-2 py-0.5 text-[10.5px] font-semibold text-ink/50">
                              {categoryLabels[service.category]}
                            </span>
                            {canManageServices && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEdit(service)}
                                  disabled={Boolean(workingServiceId)}
                                  className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 text-ink/45 transition-colors hover:border-dawn-gold/40 hover:text-midnight disabled:opacity-45"
                                  aria-label={`Edit ${service.name}`}
                                  title="Edit service"
                                >
                                  <Pencil size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(service)}
                                  disabled={Boolean(workingServiceId)}
                                  className="flex h-8 w-8 items-center justify-center rounded-full border border-alert/15 text-alert transition-colors hover:bg-alert/8 disabled:opacity-45"
                                  aria-label={`Delete ${service.name}`}
                                  title="Delete service"
                                >
                                  {isWorking ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-ink/55">{service.description}</p>
                        <div className="mt-3 space-y-1.5 text-[12px] text-ink/45">
                          <p className="flex items-center gap-1.5">
                            <MapPin size={12} /> {service.region}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Clock size={12} /> {service.hours}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Phone size={12} /> {service.contact}
                          </p>
                        </div>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${service.latitude},${service.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-dawn-coral underline underline-offset-4"
                        >
                          <ExternalLink size={12} />
                          Open map
                        </a>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {entries.length === 0 && (
              <p className="rounded-xl border border-dashed border-ink/15 px-4 py-8 text-center text-[13px] text-ink/45">
                No services match this category.
              </p>
            )}

            <p className="text-[11.5px] text-ink/35">
              {canManageServices
                ? "Super admins can edit or remove services here. Existing case referral history is preserved."
                : "Service changes are managed by a super admin."}
            </p>
          </>
        )}
      </div>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  minLength,
  maxLength,
  min,
  max,
  step,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: string;
  max?: string;
  step?: string;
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
        min={min}
        max={max}
        step={step}
        className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  required = false,
  minLength,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        rows={3}
        className="mt-2 w-full resize-none rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ServiceCategory;
  onChange: (value: ServiceCategory) => void;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold uppercase tracking-wide text-ink/35">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as ServiceCategory)}
        className="mt-2 w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-[13px] text-midnight focus:border-dawn-gold focus:outline-none"
      >
        {categoryOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
