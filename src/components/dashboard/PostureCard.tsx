import type { ClassifiedFindings } from "@/utils/classify";
import type { AugmentedRisk } from "@/utils/augmentedRisk";
import type { CompositeRisk } from "@/data/mock-data";

interface PostureCardProps {
  classified: ClassifiedFindings;
  augmented: AugmentedRisk;
  summary: string;
  compositeRisk: CompositeRisk;
}

export function generatePostureSummary(classified: ClassifiedFindings, augmented: AugmentedRisk): string {
  const overcallCount = classified?.overcall?.length || 0;
  const undercallCount = classified?.undercall?.length || 0;
  const alertCount = classified?.sensitivityAlerts?.length || 0;
  const total = overcallCount + undercallCount + alertCount;

  if (total === 0) return "Calibration posture is within expected ranges across all tracked findings.";

  const parts: string[] = [];
  if (overcallCount > 0) parts.push(`${overcallCount} overcall${overcallCount > 1 ? "s" : ""}`);
  if (undercallCount > 0) parts.push(`${undercallCount} undercall${undercallCount > 1 ? "s" : ""}`);
  if (alertCount > 0) parts.push(`${alertCount} sensitivity alert${alertCount > 1 ? "s" : ""}`);

  return `${total} flagged finding${total > 1 ? "s" : ""}: ${parts.join(", ")}. ${
    augmented.cusumBreaches > 0
      ? `${augmented.cusumBreaches} CUSUM breach${augmented.cusumBreaches > 1 ? "es" : ""} indicate sustained deviation.`
      : "No sustained CUSUM breaches detected."
  }`;
}

export default function PostureCard({ classified, augmented, summary, compositeRisk }: PostureCardProps) {
  const tierColors: Record<string, string> = {
    low: "var(--dashboard-v3-green)",
    moderate: "var(--dashboard-v3-amber)",
    elevated: "var(--dashboard-v3-red)",
    review: "var(--dashboard-v3-red)",
  };

  const clean = classified?.clean?.length || 0;
  const total = clean + (classified?.overcall?.length || 0) + (classified?.undercall?.length || 0) + (classified?.sensitivityAlerts?.length || 0);
  const calibrationPct = total > 0 ? Math.round((clean / total) * 100) : 100;

  return (
    <div className="dashboard-v3-panel px-6 py-5">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <div className="dashboard-v3-label mb-2">Calibration Posture</div>
          <div className="flex items-baseline gap-3">
            <span className="dashboard-v3-stat-value" style={{ color: tierColors[augmented.tier] || "var(--dashboard-v3-text)" }}>
              {calibrationPct}%
            </span>
            <span
              className="dashboard-v3-pill"
              style={{
                backgroundColor: `${tierColors[augmented.tier] || "var(--dashboard-v3-green)"}20`,
                color: tierColors[augmented.tier] || "var(--dashboard-v3-green)",
                borderColor: `${tierColors[augmented.tier] || "var(--dashboard-v3-green)"}40`,
              }}
            >
              {augmented.tier}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="dashboard-v3-label mb-1">Composite Risk</div>
          <div className="text-lg font-semibold" style={{ color: "var(--dashboard-v3-text)" }}>
            {compositeRisk.score.toFixed(1)}
          </div>
          <div className="text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>
            {compositeRisk.level}
          </div>
        </div>
      </div>
      <p className="text-sm" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
        {summary}
      </p>
    </div>
  );
}
