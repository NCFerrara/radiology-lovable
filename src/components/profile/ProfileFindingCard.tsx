import { useState } from "react";
import { FINDING_DISPLAY_NAMES, OVERCALL_RECOMMENDATIONS, UNDERCALL_RECOMMENDATIONS } from "@/utils/constants";
import type { FindingAnalysis } from "@/data/mock-data";
import CallRateBar from "@/components/report/CallRateBar";
import ConfusionMatrix from "@/components/report/ConfusionMatrix";
import PosteriorStrip from "./PosteriorStrip";
import CIOverlapBadge from "./CIOverlapBadge";

type FlagType = "overcall" | "undercall" | "sensitivity_alert";

const FLAG_CONFIG: Record<FlagType, { label: string; tint: string; color: string }> = {
  overcall: { label: "OVERCALLING", tint: "var(--clr-overcall-tint)", color: "var(--clr-overcall)" },
  undercall: { label: "UNDERCALLING", tint: "var(--clr-undercall-tint)", color: "var(--clr-undercall)" },
  sensitivity_alert: { label: "LOW DETECTION", tint: "var(--clr-sensitivity-tint)", color: "var(--clr-sensitivity)" },
};

function formatPercent(value: number | null | undefined): string {
  if (value == null) return "N/A";
  return `${(value * 100).toFixed(1)}%`;
}

function getPosteriorMetric(flagType: FlagType) {
  if (flagType === "overcall") return { key: "specificity_posterior" as const, label: "Specificity" };
  return { key: "sensitivity_posterior" as const, label: "Sensitivity" };
}

function buildExplanation(fa: FindingAnalysis, flagType: FlagType, baselineFa?: FindingAnalysis): string {
  const findingName = FINDING_DISPLAY_NAMES[fa.finding] || fa.finding;
  const observedRate = formatPercent(fa.observed_call_rate);
  const benchmarkRate = formatPercent(fa.benchmark_rate);

  if (flagType === "overcall") {
    return `You reported ${findingName} in ${observedRate} of cases, compared to the institutional benchmark of ${benchmarkRate}. This suggests you may be calling this finding more often than expected.`;
  }
  if (flagType === "undercall") {
    return `You reported ${findingName} in ${observedRate} of cases, compared to the institutional benchmark of ${benchmarkRate}. This suggests you may not be including this finding as often as your peers.`;
  }
  const sensitivity = formatPercent(fa.sensitivity);
  const benchmarkSensitivity = formatPercent(baselineFa?.sensitivity);
  return `Your detection rate for ${findingName} is ${sensitivity}, compared to the benchmark of ${benchmarkSensitivity}. You may be missing this finding on positive cases.`;
}

interface Props {
  fa: FindingAnalysis;
  flagType: FlagType;
  baselineFa?: FindingAnalysis;
}

export default function ProfileFindingCard({ fa, flagType, baselineFa }: Props) {
  const [expanded, setExpanded] = useState(false);
  const config = FLAG_CONFIG[flagType];
  const findingName = FINDING_DISPLAY_NAMES[fa.finding] || fa.finding;
  const recommendation = flagType === "overcall" ? OVERCALL_RECOMMENDATIONS[fa.finding] : UNDERCALL_RECOMMENDATIONS[fa.finding];
  const posteriorMetric = getPosteriorMetric(flagType);
  const radPosterior = fa.bayesian?.[posteriorMetric.key];
  const basePosterior = baselineFa?.bayesian?.[posteriorMetric.key];
  const explanation = buildExplanation(fa, flagType, baselineFa);

  return (
    <article
      id={fa.finding}
      className="rounded-xl border border-edge bg-surface-elevated p-5"
      style={{ borderLeftColor: config.color, borderLeftWidth: 4 }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold text-content">{findingName}</h3>
        <span className="rounded px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: config.tint, color: config.color }}>
          {config.label}
        </span>
        {fa.effect_size_label && fa.effect_size_label !== "trivial" && (
          <span className="text-xs text-content-secondary">({fa.effect_size_label} effect)</span>
        )}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-content-secondary">{explanation}</p>
      <div className="mt-4">
        <CallRateBar radRate={fa.observed_call_rate} benchRate={fa.benchmark_rate} flagType={flagType === "sensitivity_alert" ? "undercall" : flagType} />
      </div>
      {recommendation && (
        <div className="mt-4 rounded-lg bg-surface-alt px-4 py-3">
          <p className="text-sm leading-relaxed text-content-secondary">
            <span className="font-semibold text-content">Recommendation:</span> {recommendation}
          </p>
        </div>
      )}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--clr-accent)] transition-colors hover:text-accent-hover"
      >
        <span style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)", display: "inline-block", transition: "transform 200ms" }}>
          ▸
        </span>
        {expanded ? "Hide statistical details" : "Show statistical details"}
      </button>
      {expanded && (
        <div className="mt-4 grid gap-4 border-t border-edge-muted pt-4 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
          <div className="rounded-lg border border-edge bg-surface px-4 py-3">
            <ConfusionMatrix cm={fa.confusion_matrix} />
          </div>
          <div className="rounded-lg border border-edge bg-surface px-4 py-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-content-secondary">
                Posterior: {posteriorMetric.label}
              </span>
              <CIOverlapBadge radCi={radPosterior?.ci_95} baseCi={basePosterior?.ci_95} />
            </div>
            <PosteriorStrip radPosterior={radPosterior} basePosterior={basePosterior} label={null} height={150} />
          </div>
        </div>
      )}
    </article>
  );
}
