import type { ClassifiedFindings } from "@/utils/classify";
import type { AugmentedRisk } from "@/utils/augmentedRisk";

interface Props {
  classified: ClassifiedFindings;
  augmented: AugmentedRisk;
  topGroup: string | null;
}

export default function TrendSummary({ classified, augmented, topGroup }: Props) {
  const overcalls = classified?.overcall?.length || 0;
  const undercalls = classified?.undercall?.length || 0;
  const alerts = classified?.sensitivityAlerts?.length || 0;
  const total = overcalls + undercalls + alerts;

  return (
    <div className="dashboard-v3-panel px-6 py-5">
      <div className="dashboard-v3-label mb-4">Trend Summary</div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="dashboard-v3-subpanel px-4 py-3">
          <div className="text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>Overcalls</div>
          <div className="text-2xl font-semibold mt-1" style={{ color: overcalls > 0 ? "var(--dashboard-v3-red)" : "var(--dashboard-v3-green)" }}>
            {overcalls}
          </div>
        </div>
        <div className="dashboard-v3-subpanel px-4 py-3">
          <div className="text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>Undercalls</div>
          <div className="text-2xl font-semibold mt-1" style={{ color: undercalls > 0 ? "var(--dashboard-v3-amber)" : "var(--dashboard-v3-green)" }}>
            {undercalls}
          </div>
        </div>
        <div className="dashboard-v3-subpanel px-4 py-3">
          <div className="text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>Sensitivity Alerts</div>
          <div className="text-2xl font-semibold mt-1" style={{ color: alerts > 0 ? "var(--dashboard-v3-blue)" : "var(--dashboard-v3-green)" }}>
            {alerts}
          </div>
        </div>
        <div className="dashboard-v3-subpanel px-4 py-3">
          <div className="text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>Top Anatomy</div>
          <div className="text-sm font-medium mt-1" style={{ color: "var(--dashboard-v3-text)" }}>
            {topGroup || "—"}
          </div>
        </div>
      </div>
      {total > 0 && (
        <p className="mt-4 text-sm" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
          {total} finding{total > 1 ? "s" : ""} flagged across this reader's analyses.
          {augmented.cusumBreaches > 0
            ? ` ${augmented.cusumBreaches} CUSUM breach${augmented.cusumBreaches > 1 ? "es" : ""} suggest sustained deviation patterns.`
            : " Sequential monitoring shows no sustained deviations."}
        </p>
      )}
    </div>
  );
}
