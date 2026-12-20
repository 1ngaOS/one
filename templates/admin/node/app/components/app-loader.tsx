import { BrandMark } from "./brand";

export function AppLoader({
  label = "Loading workspace…",
  full = false,
}: {
  label?: string;
  full?: boolean;
}) {
  return (
    <div
      className={`app-loader${full ? " app-loader-full" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="app-loader-mark" aria-hidden="true">
        <BrandMark />
      </div>
      <p>{label}</p>
    </div>
  );
}
