import { useMemo } from "react";
import { useAnalysisData } from "@/hooks/useAnalysisData";
import { FINDING_DISPLAY_NAMES } from "@/utils/constants";

function kappaColor(kappa: number): string {
  if (kappa >= 0.61) return "var(--clr-success)";
  if (kappa >= 0.41) return "var(--clr-warning)";
  if (kappa >= 0.21) return "var(--clr-undercall)";
  return "var(--clr-overcall)";
}

function kappaBg(kappa: number): string {
  if (kappa >= 0.61) return "var(--clr-clean-tint)";
  if (kappa >= 0.41) return "var(--clr-undercall-tint)";
  if (kappa >= 0.21) return "var(--clr-sensitivity-tint)";
  return "var(--clr-overcall-tint)";
}

export default function InterRaterHeatmap() {
  const data = useAnalysisData();

  const entries = useMemo(() => {
    const irr = data.raw.inter_rater_reliability;
    if (!irr) return [];
    return Object.entries(irr)
      .map(([finding, entry]) => ({
        finding,
        displayName: FINDING_DISPLAY_NAMES[finding] || finding,
        kappa: entry.fleiss_kappa.kappa,
        interpretation: entry.fleiss_kappa.interpretation,
        pairwise: entry.pairwise_kappa,
      }))
      .sort((a, b) => b.kappa - a.kappa);
  }, [data]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-edge text-content-secondary">
            <th className="py-2 text-left font-medium text-xs">Finding</th>
            <th className="py-2 text-center font-medium text-xs">Fleiss κ</th>
            <th className="py-2 text-center font-medium text-xs">Interpretation</th>
            <th className="py-2 text-center font-medium text-xs">Baseline vs Alpha</th>
            <th className="py-2 text-center font-medium text-xs">Baseline vs Beta</th>
            <th className="py-2 text-center font-medium text-xs">Alpha vs Beta</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.finding} className="border-b border-edge-muted">
              <td className="py-2 pr-3 text-content">{e.displayName}</td>
              <td className="py-2 text-center">
                <span className="rounded px-2 py-0.5 text-xs font-mono font-bold" style={{ backgroundColor: kappaBg(e.kappa), color: kappaColor(e.kappa) }}>
                  {e.kappa.toFixed(3)}
                </span>
              </td>
              <td className="py-2 text-center text-xs text-content-secondary">{e.interpretation}</td>
              <td className="py-2 text-center text-xs font-mono text-content">{e.pairwise.RAD_BASELINE_vs_RAD_UNDERCALLER.toFixed(3)}</td>
              <td className="py-2 text-center text-xs font-mono text-content">{e.pairwise.RAD_BASELINE_vs_RAD_OVERCALLER.toFixed(3)}</td>
              <td className="py-2 text-center text-xs font-mono text-content">{e.pairwise.RAD_UNDERCALLER_vs_RAD_OVERCALLER.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
