import { useEffect, useState } from "react";
import {
  Check,
  Monitor,
  Moon,
  Rows3,
  StretchHorizontal,
  Sun,
} from "lucide-react";
import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT,
  normalizeHex,
  type AccentPreset,
} from "../lib/theme";
import type { AppearanceMode } from "../lib/workspace-data";

export function AccentPicker({
  accent,
  onChange,
}: {
  accent: string;
  onChange: (accent: string) => void;
}) {
  const [text, setText] = useState(accent);
  const normalizedCurrent = normalizeHex(accent) ?? DEFAULT_ACCENT;
  const validText = normalizeHex(text) !== null;

  useEffect(() => {
    setText((previous) =>
      normalizeHex(previous) === accent ? previous : accent,
    );
  }, [accent]);

  function choosePreset(preset: AccentPreset) {
    setText(preset.value);
    onChange(preset.value);
  }

  function updateText(value: string) {
    setText(value);
    const normalized = normalizeHex(value);
    if (normalized) onChange(normalized);
  }

  function commitText() {
    const normalized = normalizeHex(text);
    if (normalized) {
      onChange(normalized);
      setText(normalized);
    } else {
      setText(accent);
    }
  }

  return (
    <div className="accent-picker">
      <div
        className="preset-grid"
        role="group"
        aria-label="Accent color presets"
      >
        {ACCENT_PRESETS.map((preset) => {
          const active = normalizedCurrent === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              className={`preset${active ? " active" : ""}`}
              aria-pressed={active}
              onClick={() => choosePreset(preset)}
            >
              <span
                className="preset-swatch"
                style={{ background: preset.value }}
              />
              <span className="preset-name">{preset.name}</span>
              {active && <Check size={14} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <div className="custom-color-row">
        <label className="color-native">
          <input
            type="color"
            aria-label="Pick a custom accent color"
            value={normalizedCurrent}
            onChange={(event) => {
              const next = event.target.value;
              setText(next);
              onChange(next);
            }}
          />
          <span>Custom color</span>
        </label>
        <label className="hex-field">
          <span className="sr-only">Hex color</span>
          <input
            value={text}
            onChange={(event) => updateText(event.target.value)}
            onBlur={commitText}
            placeholder="#df1829"
            maxLength={7}
            spellCheck={false}
            aria-invalid={!validText}
          />
        </label>
        <span
          className={`hex-status${validText ? " valid" : " invalid"}`}
          role={validText ? undefined : "alert"}
        >
          {validText ? (
            <>
              <Check size={13} aria-hidden="true" /> Hex color ready
            </>
          ) : (
            "Use 3 or 6 hex digits"
          )}
        </span>
      </div>
      <p className="mini-note">
        Updates buttons, links, highlights, charts, the sidebar mark and setup
        accents.
      </p>
    </div>
  );
}

const modeOptions: {
  value: AppearanceMode;
  label: string;
  hint: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", hint: "Bright canvas", icon: Sun },
  { value: "dark", label: "Dark", hint: "Low-light canvas", icon: Moon },
  { value: "system", label: "System", hint: "Match device", icon: Monitor },
];

export function ModePicker({
  value,
  onChange,
}: {
  value: AppearanceMode;
  onChange: (mode: AppearanceMode) => void;
}) {
  return (
    <div className="mode-grid" role="group" aria-label="Color theme">
      {modeOptions.map(({ value: option, label, hint, icon: Icon }) => (
        <button
          key={option}
          type="button"
          className={`mode-card${value === option ? " active" : ""}`}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          <Icon size={18} aria-hidden="true" />
          <strong>{label}</strong>
          <small>{hint}</small>
        </button>
      ))}
    </div>
  );
}

export function DensityPicker({
  compact,
  onChange,
}: {
  compact: boolean;
  onChange: (compact: boolean) => void;
}) {
  return (
    <div className="mode-grid two" role="group" aria-label="List density">
      <button
        type="button"
        className={`mode-card${!compact ? " active" : ""}`}
        aria-pressed={!compact}
        onClick={() => onChange(false)}
      >
        <StretchHorizontal size={18} aria-hidden="true" />
        <strong>Comfortable</strong>
        <small>Roomy rows and spacing</small>
      </button>
      <button
        type="button"
        className={`mode-card${compact ? " active" : ""}`}
        aria-pressed={compact}
        onClick={() => onChange(true)}
      >
        <Rows3 size={18} aria-hidden="true" />
        <strong>Compact</strong>
        <small>Fit more rows on screen</small>
      </button>
    </div>
  );
}
