import { Link } from "react-router-dom";
import { FINDING_DISPLAY_NAMES } from "@/utils/constants";
import type { AugmentedRisk } from "@/utils/augmentedRisk";
import type { ClassifiedFindings } from "@/utils/classify";
import type { FindingAnalysis } from "@/data/mock-data";

interface ReaderRow {
  rad: { id: string; name: string };
  classified: ClassifiedFindings;
  flagged: FindingAnalysis[];
  augmented: AugmentedRisk;
  postureSummary: string;
  topGroup: string | null;
}

interface ReaderRiskTableProps {
  readerRows: ReaderRow[];
}

function tierPill(tier: AugmentedRisk["tier"]) {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
    low: { bg: "rgba(75, 212, 136, 0.12)", text: "var(--dashboard-v3-green)", border: "rgba(75, 212, 136, 0.25)" },
    moderate: { bg: "rgba(243, 171, 67, 0.12)", text: "var(--dashboard-v3-amber)", border: "rgba(243, 171, 67, 0.25)" },
    elevated: { bg: "rgba(255, 107, 114, 0.12)", text: "var(--dashboard-v3-red)", border: "rgba(255, 107, 114, 0.25)" },
    review: { bg: "rgba(255, 107, 114, 0.2)", text: "var(--dashboard-v3-red)", border: "rgba(255, 107, 114, 0.4)" },
  };
  const c = colors[tier] || colors.low;
  return (
    <span className="dashboard-v3-pill" style={{ backgroundColor: c.bg, color: c.text, borderColor: c.border }}>
      {tier}
    </span>
  );
}

export default function ReaderRiskTable({ readerRows }: ReaderRiskTableProps) {
  return (
    <section>
      <div className="dashboard-v3-section-heading">
        <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--dashboard-v3-teal)" }}>
          Reader Risk Overview
        </h3>
      </div>
      <div className="dashboard-v3-panel overflow-hidden">
        <table className="dashboard-v3-table">
          <thead>
            <tr>
              <th>Reader</th>
              <th>Tier</th>
              <th>Score</th>
              <th>Flagged</th>
              <th>Top Concern</th>
              <th>CUSUM</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {readerRows.map(({ rad, augmented, flagged }) => (
              <tr key={rad.id}>
                <td className="font-medium" style={{ color: "var(--dashboard-v3-text)" }}>
                  {rad.name}
                </td>
                <td>{tierPill(augmented.tier)}</td>
                <td style={{ color: "var(--dashboard-v3-text)" }}>{augmented.score.toFixed(1)}</td>
                <td style={{ color: "var(--dashboard-v3-text)" }}>{flagged.length}</td>
                <td style={{ color: "var(--dashboard-v3-text-secondary)" }}>
                  {augmented.topConcern ? FINDING_DISPLAY_NAMES[augmented.topConcern] || augmented.topConcern : "—"}
                </td>
                <td>
                  {augmented.cusumBreaches > 0 ? (
                    <span style={{ color: "var(--dashboard-v3-red)" }}>{augmented.cusumBreaches} breach{augmented.cusumBreaches > 1 ? "es" : ""}</span>
                  ) : (
                    <span style={{ color: "var(--dashboard-v3-green)" }}>Clear</span>
                  )}
                </td>
                <td>
                  <Link to={`/profile/${rad.id}`} className="dashboard-v3-link text-xs font-semibold">
                    View Profile →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
