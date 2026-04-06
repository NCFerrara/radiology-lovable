import { useMemo } from "react";
import { ANATOMY_GROUPS, FINDING_DISPLAY_NAMES } from "@/utils/constants";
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
  readerRows: ReaderRow[];
}

export default function InstitutionalHotspots({ readerRows }: Props) {
  const hotspots = useMemo(() => {
    const findingCounts: Record<string, number> = {};
    for (const row of readerRows) {
      for (const fa of row.flagged) {
        findingCounts[fa.finding] = (findingCounts[fa.finding] || 0) + 1;
      }
    }
    return Object.entries(findingCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8);
  }, [readerRows]);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const row of readerRows) {
      for (const fa of row.flagged) {
        for (const [groupName, findings] of ANATOMY_GROUPS) {
          if (findings.includes(fa.finding)) {
            counts[groupName] = (counts[groupName] || 0) + 1;
          }
        }
      }
    }
    return Object.entries(counts).sort(([, a], [, b]) => b - a);
  }, [readerRows]);

  return (
    <div className="dashboard-v3-panel px-6 py-5">
      <div className="dashboard-v3-label mb-4">Institutional Hotspots</div>

      {hotspots.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>No hotspots detected.</p>
      ) : (
        <>
          <div className="space-y-3 mb-5">
            {hotspots.map(([finding, count]) => {
              const maxCount = readerRows.length;
              const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;
              return (
                <div key={finding}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
                      {FINDING_DISPLAY_NAMES[finding] || finding}
                    </span>
                    <span className="text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>
                      {count}/{maxCount} readers
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ backgroundColor: "var(--dashboard-v3-surface-strong)" }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: "var(--dashboard-v3-teal)" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t pt-4" style={{ borderColor: "var(--dashboard-v3-divider)" }}>
            <div className="dashboard-v3-label mb-3">By Anatomy Group</div>
            <div className="flex flex-wrap gap-2">
              {groupCounts.map(([group, count]) => (
                <span
                  key={group}
                  className="dashboard-v3-pill"
                  style={{
                    backgroundColor: "rgba(42, 212, 197, 0.08)",
                    color: "var(--dashboard-v3-teal)",
                    borderColor: "rgba(42, 212, 197, 0.2)",
                  }}
                >
                  {group} ({count})
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
