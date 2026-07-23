"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  DoorOpen,
  HeartPulse,
  Home as HomeIcon,
  LocateFixed,
  MapPinned,
  Navigation,
  Phone,
  Scale,
  Stethoscope,
} from "lucide-react";
import {
  assistanceEntries,
  categoryLabels,
  regions,
  type ServiceCategory,
} from "./data";
import { listServices, type SupportService } from "@/lib/services";

const categoryIcons: Record<ServiceCategory, typeof Stethoscope> = {
  medical: Stethoscope,
  legal: Scale,
  psychosocial: HeartPulse,
  shelter: HomeIcon,
};

const categoryFilters: { value: ServiceCategory | "all"; label: string }[] = [
  { value: "all", label: "All services" },
  { value: "medical", label: "Medical" },
  { value: "legal", label: "Legal" },
  { value: "psychosocial", label: "Counseling" },
  { value: "shelter", label: "Shelter" },
];

type UserLocation = {
  latitude: number;
  longitude: number;
};

function distanceInKm(from: UserLocation, entry: SupportService) {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(entry.latitude - from.latitude);
  const dLng = toRadians(entry.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(entry.latitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(distance: number) {
  if (distance < 1) return `${Math.round(distance * 1000)} m away`;
  return `${distance < 10 ? distance.toFixed(1) : Math.round(distance)} km away`;
}

export function ServiceDirectory() {
  const [services, setServices] = useState<SupportService[]>(assistanceEntries);
  const [serviceError, setServiceError] = useState("");
  const [category, setCategory] = useState<ServiceCategory | "all">("all");
  const [region, setRegion] = useState("All regions");
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    "idle" | "loading" | "ready" | "unsupported" | "error"
  >("idle");

  const filtered = useMemo(() => {
    return services
      .map((entry) => ({
        entry,
        distance: userLocation ? distanceInKm(userLocation, entry) : null,
      }))
      .filter(({ entry }) => {
        const matchesCategory = category === "all" || entry.category === category;
        const matchesRegion = region === "All regions" || entry.region === region;
        return matchesCategory && matchesRegion;
      })
      .sort((a, b) => {
        if (!userLocation) return 0;
        return (a.distance ?? Number.POSITIVE_INFINITY) - (b.distance ?? Number.POSITIVE_INFINITY);
      });
  }, [category, region, services, userLocation]);

  useEffect(() => {
    let active = true;

    listServices()
      .then((items) => {
        if (!active) return;
        setServices(items);
        setServiceError("");
      })
      .catch((error) => {
        if (!active) return;
        setServiceError(error instanceof Error ? error.message : "Unable to load the latest service directory.");
      });

    return () => {
      active = false;
    };
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("unsupported");
      return;
    }

    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocationStatus("ready");
      },
      () => setLocationStatus("error"),
      { enableHighAccuracy: false, maximumAge: 600000, timeout: 8000 },
    );
  };

  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-140">
            <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
              Resource locator
            </p>
            <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
              A practical directory with distance and directions.
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={requestLocation}
              disabled={locationStatus === "loading"}
              className="inline-flex h-fit items-center justify-center gap-2 rounded-full border border-ink/12 bg-white px-5 py-3 text-[13.5px] font-semibold text-midnight transition-colors hover:border-dawn-gold/50 disabled:opacity-50"
            >
              <LocateFixed size={15} />
              {locationStatus === "loading"
                ? "Finding location"
                : locationStatus === "ready"
                  ? "Location active"
                  : "Use my location"}
            </button>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="h-fit rounded-full border border-ink/12 bg-white px-5 py-3 text-[13.5px] font-medium text-ink/70 focus:border-dawn-gold focus:outline-none"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-10 flex flex-wrap gap-3">
          {categoryFilters.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`rounded-full border px-5 py-2.5 text-[13.5px] font-medium transition-colors duration-200 ${
                category === c.value
                  ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                  : "border-ink/12 bg-white text-ink/60 hover:border-ink/25"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {(locationStatus === "unsupported" || locationStatus === "error") && (
          <p className="mb-4 rounded-xl border border-dawn-gold/25 bg-dawn-gold/10 px-4 py-3 text-[12.5px] text-[#8a571c]">
            Location could not be used. You can still filter by region or open directions for any listed service.
          </p>
        )}
        {serviceError && (
          <p className="mb-4 rounded-xl border border-dawn-gold/25 bg-dawn-gold/10 px-4 py-3 text-[12.5px] text-[#8a571c]">
            Showing the built-in service list because the latest directory could not be loaded.
          </p>
        )}

        <motion.p
          key={filtered.length}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 text-[13px] text-ink/40"
        >
          {filtered.length} {filtered.length === 1 ? "service" : "services"} found
        </motion.p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map(({ entry, distance }, i) => {
              const Icon = categoryIcons[entry.category];
              return (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, delay: i * 0.03 }}
                  className="rounded-2xl border border-ink/8 bg-white p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dawn-gold/10">
                        <Icon size={17} className="text-dawn-coral" strokeWidth={1.8} />
                      </span>
                      <span className="rounded-full bg-safe-teal/10 px-3 py-1 text-[11.5px] font-medium text-safe-teal-deep">
                        {categoryLabels[entry.category]}
                      </span>
                    </div>
                    <span className="shrink-0 text-[12px] text-ink/40">{entry.region}</span>
                  </div>

                  <h3 className="mt-4 font-display text-[17px] font-semibold text-midnight">
                    {entry.name}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink/55">
                    {entry.description}
                  </p>

                  <div className="mt-5 space-y-2.5 border-t border-ink/8 pt-5">
                    <div className="flex items-start gap-2.5">
                      <Clock size={14} className="mt-0.5 shrink-0 text-ink/35" />
                      <span className="text-[12.5px] text-ink/55">{entry.hours}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone size={14} className="mt-0.5 shrink-0 text-ink/35" />
                      <span className="text-[12.5px] text-ink/55">{entry.contact}</span>
                    </div>
                    {distance !== null && (
                      <div className="flex items-start gap-2.5">
                        <Navigation size={14} className="mt-0.5 shrink-0 text-ink/35" />
                        <span className="text-[12.5px] text-ink/55">{formatDistance(distance)}</span>
                      </div>
                    )}
                    {entry.walkInAllowed && (
                      <div className="flex items-start gap-2.5">
                        <DoorOpen size={14} className="mt-0.5 shrink-0 text-ink/35" />
                        <span className="text-[12.5px] text-ink/55">Walk ins welcome</span>
                      </div>
                    )}
                  </div>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${entry.latitude},${entry.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-[12.5px] font-semibold text-dawn-coral underline underline-offset-4"
                  >
                    <MapPinned size={14} />
                    Open directions
                  </a>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink/15 py-16 text-center">
            <p className="text-[14px] text-ink/45">
              No services match those filters yet, try a different region.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
