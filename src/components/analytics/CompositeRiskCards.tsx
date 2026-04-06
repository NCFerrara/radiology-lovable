import { useAnalysisData } from "@/hooks/useAnalysisData";

function riskLevelColor(level: string): string {
  switch (level) {
    case "low": return "var(--clr-success)";
    case "moderate": return "var(--clr-warning)";
    case "high": return "var(--clr-overcall)";
    case "critical": return "var(--clr-critical)";
    default: return "var(--clr-text-secondary)";
  }
}

function riskLevelTint(level: string): string {
  switch (level) {
    case "low": return "var(--clr-clean-tint)";
    case "moderate": return "var(--clr-undercall-tint)";
    case "high": return "var(--clr-overcall-tint)";
    case "critical": return "var(--clr-overcall-tint)";
    default: return "var(--clr-bg-tertiary)";
  }
}

export default function CompositeRiskCards() {
  const data = useAnalysisData();
  const nonBaseline = data.raw.radiologist_analyses.filter((ra) => ra.radiologist_id !== "RAD_BASELINE");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {nonBaseline.map((ra) => {
        const risk = ra.composite_risk;
        const color = riskLevelColor(risk.level);
        const tint = riskLevelTint(risk.level);

        return (
          <div key={ra.radiologist_id} className="rounded-lg border border-edge bg-surface-elevated p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-content">{ra.radiologist_name}</h4>
              <span className="rounded-full px-3 py-1 text-xs font-bold uppercase" style={{ backgroundColor: tint, color }}>
                {risk.level}
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-3xl font-light" style={{ color }}>{risk.score.toFixed(1)}</span>
              <span className="text-xs text-content-secondary">composite score</span>
            </div>
            <div className="space-y-2">
              {Object.entries(risk.components).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-xs text-content-secondary">
                    {key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 rounded-full bg-surface-tertiary">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(value / 10 * 100, 100)}%`, backgroundColor: color }} />
                    </div>
                    <span className="text-xs font-mono text-content">{value.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
