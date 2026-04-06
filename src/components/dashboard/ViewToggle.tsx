interface ViewToggleProps {
  view: "institution" | "radiologist";
  onChange: (view: "institution" | "radiologist") => void;
}

export default function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div
      className="inline-flex rounded-full p-1"
      style={{ backgroundColor: "var(--dashboard-v3-surface)", border: "1px solid var(--dashboard-v3-border)" }}
    >
      {(["institution", "radiologist"] as const).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
          style={{
            backgroundColor: view === v ? "var(--dashboard-v3-teal)" : "transparent",
            color: view === v ? "#0b0e14" : "var(--dashboard-v3-text-secondary)",
          }}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
