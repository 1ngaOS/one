export type AccentPreset = {
  name: string;
  value: string;
};

export const DEFAULT_ACCENT = "#df1829";

export const ACCENT_PRESETS: AccentPreset[] = [
  { name: "Crimson", value: "#df1829" },
  { name: "Cobalt", value: "#2563eb" },
  { name: "Violet", value: "#7c3aed" },
  { name: "Emerald", value: "#059669" },
  { name: "Amber", value: "#d97706" },
  { name: "Rose", value: "#e11d48" },
  { name: "Teal", value: "#0d9488" },
  { name: "Graphite", value: "#4b5563" },
];

export function normalizeHex(input: string): string | null {
  const value = input.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(value)) return null;
  const expanded =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  return `#${expanded.toLowerCase()}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex) ?? DEFAULT_ACCENT;
  const value = normalized.slice(1);
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function toHex(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, "0");
}

export function mixHex(hex: string, target: string, weight: number): string {
  const sourceRgb = hexToRgb(hex);
  const targetRgb = hexToRgb(target);
  const ratio = Math.max(0, Math.min(1, weight));
  const channels = sourceRgb.map((channel, index) =>
    Math.round(channel + (targetRgb[index] - channel) * ratio),
  );
  return `#${channels.map(toHex).join("")}`;
}

function relativeLuminance(hex: string): number {
  const channels = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function contrastRatio(first: string, second: string): number {
  const lighter = Math.max(relativeLuminance(first), relativeLuminance(second));
  const darker = Math.min(relativeLuminance(first), relativeLuminance(second));
  return (lighter + 0.05) / (darker + 0.05);
}

export function contrastInk(hex: string): "#ffffff" | "#111114" {
  const safe = normalizeHex(hex) ?? DEFAULT_ACCENT;
  return contrastRatio(safe, "#ffffff") >= contrastRatio(safe, "#111114")
    ? "#ffffff"
    : "#111114";
}

export function readableAccent(
  hex: string,
  background: "#ffffff" | "#0f0f12",
): string {
  const safe = normalizeHex(hex) ?? DEFAULT_ACCENT;
  const target = background === "#ffffff" ? "#000000" : "#ffffff";
  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixHex(safe, target, step * 0.05);
    if (contrastRatio(candidate, background) >= 4.5) return candidate;
  }
  return background === "#ffffff" ? "#000000" : "#ffffff";
}

export function themeStyleVars(accent: string): Record<string, string> {
  const safe = normalizeHex(accent) ?? DEFAULT_ACCENT;
  const [red, green, blue] = hexToRgb(safe);
  return {
    "--accent": safe,
    "--accent-rgb": `${red} ${green} ${blue}`,
    "--accent-ink": contrastInk(safe),
    "--accent-hover": mixHex(safe, "#000000", 0.14),
    "--accent-light": mixHex(safe, "#ffffff", 0.28),
    "--accent-text-light": readableAccent(safe, "#ffffff"),
    "--accent-text-dark": readableAccent(safe, "#0f0f12"),
  };
}

export function resolveMode(
  mode: "light" | "dark" | "system",
  prefersDark: boolean,
): "light" | "dark" {
  return mode === "system" ? (prefersDark ? "dark" : "light") : mode;
}

export function applyTheme(
  appearance: { accent: string; mode: "light" | "dark" | "system" },
  prefersDark: boolean,
  root: HTMLElement = document.documentElement,
): "light" | "dark" {
  const resolved = resolveMode(appearance.mode, prefersDark);
  root.dataset.theme = resolved;
  for (const [property, value] of Object.entries(
    themeStyleVars(appearance.accent),
  )) {
    root.style.setProperty(property, value);
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute("content", resolved === "dark" ? "#0c0c0f" : "#ffffff");
  return resolved;
}
