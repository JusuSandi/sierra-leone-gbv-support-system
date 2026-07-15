const COLORS = [
  "var(--color-dawn-gold)",
  "var(--color-safe-teal)",
  "var(--color-dawn-coral)",
  "var(--color-dusk-light)",
  "#f2c2a0",
  "#9ad7ca",
];

export function getInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function colorForIdentity(seed: string) {
  const value = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return COLORS[value % COLORS.length];
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
