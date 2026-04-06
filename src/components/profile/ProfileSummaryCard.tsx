import { ANATOMY_GROUPS } from "@/utils/constants";
import type { RadiologistAnalysis } from "@/data/mock-data";
import type { ClassifiedFindings } from "@/utils/classify";

interface Props {
  ra: RadiologistAnalysis;
  classifiedData: ClassifiedFindings;
  totalFindings: number;
}

function joinWithAnd(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function getValueToneClasses(tone: string): string {
  switch (tone) {
    case "success": return "text-success";
    case "overcall": return "text-overcall";
    case "undercall": return "text-undercall";
    default: return "text-content";
  }
}

export default function ProfileSummaryCard({ ra, classifiedData, totalFindings }: Props) {
  const overcall = classifiedData?.overcall || [];
  const undercall = classifiedData?.undercall || [];
  const sensitivityAlerts = classifiedData?.sensitivityAlerts || [];
  const clean = classifiedData?.clean || [];

  const total = totalFindings || ra?.finding_analyses?.length || 0;
  const blindSpotCount = undercall.length + sensitivityAlerts.length;
  const allFlagged = [...overcall, ...undercall, ...sensitivityAlerts];
  const flaggedCount = allFlagged.length;
  const cleanCount = clean.length;
  const calibrationPct = total > 0 ? Math.round((cleanCount / total) * 100) : 0;
  const isCalibrated = total > 0 && cleanCount >= total * 0.8;

  const flaggedFindings = new Set(allFlagged.map((fa) => fa.finding));
  const affectedGroups = ANATOMY_GROUPS
    .filter(([, findings]) => findings.some((f) => flaggedFindings.has(f)))
    .map(([groupName]) => groupName);

  let headline = "No tracked findings available.";
  let detail = "This profile does not yet include calibrated benchmark counts.";

  if (total > 0) {
    if (flaggedCount === 0) {
      headline = `All ${total} findings are tracking within benchmark range.`;
      detail = "No rate-based outliers or low-detection alerts are active for this reader.";
    } else {
      headline = `${cleanCount} of ${total} findings are tracking within benchmark range.`;
      const groupPrefix = affectedGroups.length === 1
        ? `in ${affectedGroups[0]}`
        : affectedGroups.length > 1
          ? `across ${joinWithAnd(affectedGroups)}`
          : "in tracked anatomy groups";
      detail = `${flaggedCount} finding${flaggedCount === 1 ? "" : "s"} ${groupPrefix} need${flaggedCount === 1 ? "s" : ""} closer review against the institutional benchmark.`;
    }
  }

  const attentionTone = overcall.length > blindSpotCount ? "overcall" : blindSpotCount > overcall.length ? "undercall" : "neutral";

  const stats = [
    { key: "within-range", label: "Within Range", value: total > 0 ? `${cleanCount}/${total}` : "0", detail: `${calibrationPct}% benchmark alignment`, tone: "success" },
    { key: "attention-needed", label: "Attention Needed", value: String(flaggedCount), detail: `${flaggedCount} flagged finding${flaggedCount === 1 ? "" : "s"}`, tone: flaggedCount > 0 ? attentionTone : "neutral" },
    { key: "overcalls", label: "Overcalls", value: String(overcall.length), detail: "Rate-based calls above benchmark", tone: "overcall" },
    { key: "blind-spots", label: "Blind Spots", value: String(blindSpotCount), detail: "Undercalls or low-detection alerts", tone: "undercall" },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-edge bg-surface-elevated">
      <div className="px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isCalibrated ? "bg-[var(--clr-clean-tint)] text-success" : "bg-[var(--clr-accent-muted)] text-accent-hover"}`}>
            {isCalibrated ? "Calibrated" : "Improving"}
          </span>
          <span className="text-sm text-content-secondary">{ra.radiologist_name}</span>
          {total > 0 && (
            <span className="rounded-full bg-surface-alt px-2.5 py-1 text-xs font-medium text-content-secondary">
              {total} tracked findings
            </span>
          )}
        </div>
        <div className="mt-4 space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-content">{headline}</h2>
          <p className="max-w-3xl text-sm leading-relaxed text-content-secondary">{detail}</p>
        </div>
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-content-secondary">
            <span>Benchmark Alignment</span>
            <span>{cleanCount}/{total || 0}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-alt">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${calibrationPct}%`, backgroundColor: isCalibrated ? "var(--clr-success)" : "var(--clr-accent)" }}
            />
          </div>
        </div>
      </div>
      <div className="grid gap-px border-t border-edge-muted bg-[var(--clr-border-muted)] sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.key} className="bg-surface px-5 py-4 sm:px-6">
            <div className="text-xs font-medium uppercase tracking-[0.18em] text-content-secondary">{stat.label}</div>
            <div className={`mt-2 text-2xl font-semibold ${getValueToneClasses(stat.tone)}`}>{stat.value}</div>
            <p className="mt-1 text-xs leading-relaxed text-content-secondary">{stat.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
