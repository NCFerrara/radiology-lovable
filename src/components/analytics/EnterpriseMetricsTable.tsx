import { useMemo } from "react";
import { useAnalysisData } from "@/hooks/useAnalysisData";
import { FINDING_DISPLAY_NAMES } from "@/utils/constants";

function fmtPct(v: number | null | undefined): string {
  if (v == null) return "—";
  return `${(v * 100).toFixed(1)}%`;
}

export default function EnterpriseMetricsTable() {
  const data = useAnalysisData();

  const rows = useMemo(() => {
    const nonBaseline = data.raw.radiologist_analyses.filter((ra) => ra.radiologist_id !== "RAD_BASELINE");
    const allRows: {
      radName: string;
      finding: string;
      displayName: string;
      sensitivity: number;
      specificity: number;
      ppv: number;
      npv: number;
      f1: number;
      youdens: number;
    }[] = [];

    for (const ra of nonBaseline) {
      for (const fa of ra.finding_analyses) {
        if (fa.is_outlier || fa.sensitivity < 0.8) {
          allRows.push({
            radName: ra.radiologist_name,
            finding: fa.finding,
            displayName: FINDING_DISPLAY_NAMES[fa.finding] || fa.finding,
            sensitivity: fa.sensitivity,
            specificity: fa.specificity,
            ppv: fa.positive_predictive_value,
            npv: fa.negative_predictive_value,
            f1: fa.f1_score,
            youdens: fa.youdens_j,
          });
        }
      }
    }
    return allRows;
  }, [data]);

  if (rows.length === 0) {
    return <p className="text-sm text-content-secondary">No flagged metrics to display.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-edge">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-surface-tertiary text-content-secondary">
            <th className="px-3 py-2 text-left text-xs font-medium">Reader</th>
            <th className="px-3 py-2 text-left text-xs font-medium">Finding</th>
            <th className="px-3 py-2 text-center text-xs font-medium">Sens</th>
            <th className="px-3 py-2 text-center text-xs font-medium">Spec</th>
            <th className="px-3 py-2 text-center text-xs font-medium">PPV</th>
            <th className="px-3 py-2 text-center text-xs font-medium">NPV</th>
            <th className="px-3 py-2 text-center text-xs font-medium">F1</th>
            <th className="px-3 py-2 text-center text-xs font-medium">Youden's J</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={`${row.radName}-${row.finding}`} className={i % 2 === 1 ? "bg-surface-alt" : "bg-surface"}>
              <td className="px-3 py-2 text-content">{row.radName}</td>
              <td className="px-3 py-2 text-content">{row.displayName}</td>
              <td className="px-3 py-2 text-center">{fmtPct(row.sensitivity)}</td>
              <td className="px-3 py-2 text-center">{fmtPct(row.specificity)}</td>
              <td className="px-3 py-2 text-center">{fmtPct(row.ppv)}</td>
              <td className="px-3 py-2 text-center">{fmtPct(row.npv)}</td>
              <td className="px-3 py-2 text-center">{fmtPct(row.f1)}</td>
              <td className="px-3 py-2 text-center">{row.youdens.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
