import { useMemo } from "react";
import type { ProcessedData } from "@/hooks/useAnalysisData";
import type { ClassifiedFindings } from "@/utils/classify";
import type { FindingAnalysis } from "@/data/mock-data";
import type { AugmentedRisk } from "@/utils/augmentedRisk";

interface ReaderRow {
  rad: { id: string; name: string };
  classified: ClassifiedFindings;
  flagged: FindingAnalysis[];
  augmented: AugmentedRisk;
  postureSummary: string;
  topGroup: string | null;
}

interface Props {
  data: ProcessedData;
  readerRows: ReaderRow[];
}

export default function StabilityCohesion({ data, readerRows }: Props) {
  const avgKappaByFinding = useMemo(() => {
    const irr = data.raw.inter_rater_reliability;
    if (!irr) return [];
    return Object.entries(irr)
      .map(([finding, entry]) => {
        const pws = Object.values(entry.pairwise_kappa);
        const avg = pws.reduce((s, v) => s + v, 0) / pws.length;
        return { finding, kappa: entry.fleiss_kappa.kappa, interpretation: entry.fleiss_kappa.interpretation, avgPairwise: avg };
      })
      .sort((a, b) => a.kappa - b.kappa)
      .slice(0, 5);
  }, [data]);

  const cusumSummary = useMemo(() => {
    let total = 0;
    let breaches = 0;
    const cm = data.raw.cusum_monitoring;
    if (!cm) return { total: 0, breaches: 0 };
    for (const radEntries of Object.values(cm)) {
      for (const entry of Object.values(radEntries)) {
        total++;
        if (entry.breach_detected) breaches++;
      }
    }
    return { total, breaches };
  }, [data]);

  return (
    <div className="dashboard-v3-panel px-6 py-5">
      <div className="dashboard-v3-label mb-4">Stability & Cohesion</div>

      <div className="dashboard-v3-subpanel px-4 py-3 mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
            CUSUM Monitoring
          </span>
          <span
            className="dashboard-v3-pill"
            style={{
              backgroundColor: cusumSummary.breaches > 0 ? "rgba(255, 107, 114, 0.12)" : "rgba(75, 212, 136, 0.12)",
              color: cusumSummary.breaches > 0 ? "var(--dashboard-v3-red)" : "var(--dashboard-v3-green)",
              borderColor: cusumSummary.breaches > 0 ? "rgba(255, 107, 114, 0.25)" : "rgba(75, 212, 136, 0.25)",
            }}
          >
            {cusumSummary.breaches} breaches
          </span>
        </div>
        <p className="text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>
          {cusumSummary.total} monitored series across {readerRows.length} readers
        </p>
      </div>

      <div className="dashboard-v3-label mb-3">Lowest Agreement Findings</div>
      <div className="space-y-2">
        {avgKappaByFinding.map(({ finding, kappa, interpretation }) => (
          <div key={finding} className="flex items-center justify-between">
            <span className="text-xs" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
              {finding.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono" style={{ color: "var(--dashboard-v3-text)" }}>
                κ = {kappa.toFixed(3)}
              </span>
              <span
                className="dashboard-v3-pill text-[9px]"
                style={{
                  backgroundColor: kappa < 0.2 ? "rgba(255, 107, 114, 0.12)" : "rgba(243, 171, 67, 0.12)",
                  color: kappa < 0.2 ? "var(--dashboard-v3-red)" : "var(--dashboard-v3-amber)",
                  borderColor: kappa < 0.2 ? "rgba(255, 107, 114, 0.25)" : "rgba(243, 171, 67, 0.25)",
                }}
              >
                {interpretation}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
