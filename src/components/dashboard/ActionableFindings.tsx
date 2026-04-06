import { Link } from "react-router-dom";
import { FINDING_DISPLAY_NAMES } from "@/utils/constants";
import type { FindingAnalysis } from "@/data/mock-data";

interface Props {
  flagged: FindingAnalysis[];
  radId: string;
}

function flagColor(fa: FindingAnalysis): { bg: string; text: string; label: string } {
  if (fa.is_outlier && fa.direction === "over") {
    return { bg: "rgba(255, 107, 114, 0.12)", text: "var(--dashboard-v3-red)", label: "OVER" };
  }
  if (fa.is_outlier && fa.direction === "under") {
    return { bg: "rgba(243, 171, 67, 0.12)", text: "var(--dashboard-v3-amber)", label: "UNDER" };
  }
  return { bg: "rgba(104, 168, 255, 0.12)", text: "var(--dashboard-v3-blue)", label: "ALERT" };
}

export default function ActionableFindings({ flagged, radId }: Props) {
  return (
    <div className="dashboard-v3-panel px-6 py-5">
      <div className="dashboard-v3-label mb-4">Actionable Findings</div>
      {flagged.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>
          No actionable findings. All tracked findings are within benchmark ranges.
        </p>
      ) : (
        <div className="space-y-3">
          {flagged.slice(0, 6).map((fa) => {
            const fc = flagColor(fa);
            return (
              <div key={fa.finding} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="dashboard-v3-pill"
                    style={{ backgroundColor: fc.bg, color: fc.text, borderColor: `${fc.text}40` }}
                  >
                    {fc.label}
                  </span>
                  <span className="text-sm" style={{ color: "var(--dashboard-v3-text)" }}>
                    {FINDING_DISPLAY_NAMES[fa.finding] || fa.finding}
                  </span>
                </div>
                <Link
                  to={`/profile/${radId}#${fa.finding}`}
                  className="dashboard-v3-link text-xs"
                >
                  Details →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
