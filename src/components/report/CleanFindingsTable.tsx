import { ANATOMY_GROUPS, FINDING_DISPLAY_NAMES } from "@/utils/constants";
import type { FindingAnalysis } from "@/data/mock-data";

function fmtPct(v: number | null | undefined): string {
  if (v == null) return "N/A";
  return `${(v * 100).toFixed(1)}%`;
}

interface Props {
  cleanFindings: FindingAnalysis[];
}

export default function CleanFindingsTable({ cleanFindings }: Props) {
  if (!cleanFindings || cleanFindings.length === 0) {
    return (
      <div className="mb-6">
        <h3 className="mb-2 text-lg font-semibold text-content">Findings Within Normal Range</h3>
        <p className="text-sm text-content-secondary">All findings were flagged — see details above.</p>
      </div>
    );
  }

  const cleanByName: Record<string, FindingAnalysis> = {};
  for (const fa of cleanFindings) {
    cleanByName[fa.finding] = fa;
  }

  return (
    <div className="mb-6">
      <h3 className="mb-3 text-lg font-semibold text-content">Findings Within Normal Range</h3>
      {ANATOMY_GROUPS.map(([groupName, findings]) => {
        const groupItems = findings.filter((f) => f in cleanByName);
        if (groupItems.length === 0) return null;
        return (
          <div key={groupName} className="mb-4">
            <h4 className="mb-1 text-sm font-semibold text-content">{groupName}</h4>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-surface-tertiary text-content">
                  <th className="px-3 py-1.5 text-left text-xs">Finding</th>
                  <th className="px-3 py-1.5 text-center text-xs">Call Rate</th>
                  <th className="px-3 py-1.5 text-center text-xs">Benchmark</th>
                  <th className="px-3 py-1.5 text-center text-xs">Sensitivity</th>
                  <th className="px-3 py-1.5 text-center text-xs">Specificity</th>
                </tr>
              </thead>
              <tbody>
                {groupItems.map((finding, i) => {
                  const fa = cleanByName[finding];
                  return (
                    <tr key={finding} className={i % 2 === 1 ? "bg-surface-alt" : "bg-surface"}>
                      <td className="px-3 py-1.5 text-content">{FINDING_DISPLAY_NAMES[finding] || finding}</td>
                      <td className="px-3 py-1.5 text-center">{fmtPct(fa.observed_call_rate)}</td>
                      <td className="px-3 py-1.5 text-center">{fmtPct(fa.benchmark_rate)}</td>
                      <td className="px-3 py-1.5 text-center">{fmtPct(fa.sensitivity)}</td>
                      <td className="px-3 py-1.5 text-center">{fmtPct(fa.specificity)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
