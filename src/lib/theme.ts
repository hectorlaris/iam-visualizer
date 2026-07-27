export const C = {
  bg: "#0A0E12",
  panel: "#11161C",
  panel2: "#161C23",
  border: "#232B34",
  borderLit: "#33404C",
  text: "#E7ECEF",
  muted: "#7C8A96",
  faint: "#4C5966",
  safe: "#3DDC97",
  warn: "#F5B942",
  danger: "#FF5C5C",
  gold: "#E8A33D",
} as const;

export const mono = `"IBM Plex Mono", "SFMono-Regular", Menlo, monospace`;
export const sans = `"IBM Plex Sans", -apple-system, "Segoe UI", sans-serif`;

export function levelColor(level: "danger" | "warn" | "safe"): string {
  if (level === "danger") return C.danger;
  if (level === "warn") return C.warn;
  return C.safe;
}
