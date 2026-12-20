import { describe, expect, it } from "vitest";
import {
  ACCENT_PRESETS,
  contrastInk,
  contrastRatio,
  hexToRgb,
  mixHex,
  normalizeHex,
  readableAccent,
  resolveMode,
  themeStyleVars,
} from "./theme";

describe("theme helpers", () => {
  it("normalizes three and six digit hex values", () => {
    expect(normalizeHex("#ABC")).toBe("#aabbcc");
    expect(normalizeHex("df1829")).toBe("#df1829");
    expect(normalizeHex("  #F0a ")).toBe("#ff00aa");
    expect(normalizeHex("not-a-color")).toBeNull();
    expect(normalizeHex("#12345")).toBeNull();
    expect(normalizeHex("#ggg")).toBeNull();
  });

  it("ships only valid accent presets", () => {
    for (const preset of ACCENT_PRESETS) {
      expect(normalizeHex(preset.value)).toBe(preset.value);
    }
  });

  it("parses hex channels and mixes colors", () => {
    expect(hexToRgb("#ff8000")).toEqual([255, 128, 0]);
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(mixHex("#ffffff", "#000000", 0)).toBe("#ffffff");
  });

  it("picks a readable ink color for the accent", () => {
    expect(contrastInk("#111114")).toBe("#ffffff");
    expect(contrastInk("#fef08a")).toBe("#111114");
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
  });

  it("derives accessible accent text colors for both themes", () => {
    for (const { value } of ACCENT_PRESETS) {
      expect(
        contrastRatio(readableAccent(value, "#ffffff"), "#ffffff"),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(readableAccent(value, "#0f0f12"), "#0f0f12"),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("builds live accent style variables", () => {
    const vars = themeStyleVars("#2563eb");
    expect(vars["--accent"]).toBe("#2563eb");
    expect(vars["--accent-rgb"]).toBe("37 99 235");
    expect(vars["--accent-ink"]).toBe("#ffffff");
    expect(vars["--accent-text-light"]).toBeTruthy();
    expect(vars["--accent-text-dark"]).toBeTruthy();
  });

  it("resolves light, dark and system appearance modes", () => {
    expect(resolveMode("light", true)).toBe("light");
    expect(resolveMode("dark", false)).toBe("dark");
    expect(resolveMode("system", true)).toBe("dark");
    expect(resolveMode("system", false)).toBe("light");
  });
});
