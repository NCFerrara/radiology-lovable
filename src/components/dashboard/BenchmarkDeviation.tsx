import { useMemo } from "react";
import { FINDING_DISPLAY_NAMES } from "@/utils/constants";
import type { ClassifiedFindings } from "@/utils/classify";
import type { FindingAnalysis } from "@/data/mock-data";

interface Props {
  classified: ClassifiedFindings;
  analyses: Record<string, FindingAnalysis>;
}

export default function BenchmarkDeviation({ classified, analyses }: Props) {
  const deviations = useMemo(() => {
    const all = Object.values(analyses);
    return all
      .filter((fa) => Math.abs(fa.z_score) > 0.5)
      .sort((a, b) => Math.abs(b.z_score) - Math.abs(a.z_score))
      .slice(0, 6);
  }, [analyses]);

  return (
    <div className="dashboard-v3-panel px-6 py-5">
      <div className="dashboard-v3-label mb-4">Benchmark Deviation</div>
      {deviations.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>
          All findings are tracking close to institutional benchmarks.
        </p>
      ) : (
        <div className="space-y-3">
          {deviations.map((fa) => {
            const isAbove = fa.z_score > 0;
            const barColor = isAbove ? "var(--dashboard-v3-red)" : "var(--dashboard-v3-amber)";
            const barWidth = Math.min(Math.abs(fa.z_score) / 4 * 100, 100);
            return (
              <div key={fa.finding}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
                    {FINDING_DISPLAY_NAMES[fa.finding] || fa.finding}
                  </span>
                  <span className="text-xs font-mono" style={{ color: "var(--dashboard-v3-text)" }}>
                    z = {fa.z_score > 0 ? "+" : ""}{fa.z_score.toFixed(2)}
                  </span>
                </div>
                <div className="h-1.5 rounded-full" style={{ backgroundColor: "var(--dashboard-v3-surface-strong)" }}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${barWidth}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
