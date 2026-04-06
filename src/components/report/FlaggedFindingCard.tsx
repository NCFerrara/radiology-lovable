import { FINDING_DISPLAY_NAMES, COLORS, OVERCALL_RECOMMENDATIONS, UNDERCALL_RECOMMENDATIONS } from "@/utils/constants";
import type { FindingAnalysis } from "@/data/mock-data";
import ConfusionMatrix from "./ConfusionMatrix";
import CallRateBar from "./CallRateBar";
import PosteriorStrip from "@/components/profile/PosteriorStrip";

interface Props {
  fa: FindingAnalysis;
  flagType: string;
  flagLabel: string;
  baselineFa?: FindingAnalysis;
}

export default function FlaggedFindingCard({ fa, flagType, flagLabel, baselineFa }: Props) {
  const name = FINDING_DISPLAY_NAMES[fa.finding] || fa.finding;
  const color = flagType === "overcall" ? COLORS.overcall : COLORS.undercall;
  const tint = flagType === "overcall" ? "var(--clr-overcall-tint)" : "var(--clr-undercall-tint)";
  const metricKey = flagType === "overcall" ? "specificity_posterior" as const : "sensitivity_posterior" as const;
  const metricLabel = flagType === "overcall" ? "Specificity" : "Sensitivity";
  const rec = flagType === "overcall" ? OVERCALL_RECOMMENDATIONS[fa.finding] : UNDERCALL_RECOMMENDATIONS[fa.finding];
  const radPosterior = fa.bayesian?.[metricKey];
  const basePosterior = baselineFa?.bayesian?.[metricKey];

  return (
    <div className="mb-4 rounded-lg border border-edge bg-surface p-4" style={{ borderLeftColor: color, borderLeftWidth: 4 }}>
      <div className="flex items-center gap-2 mb-3">
        <h4 className="font-bold text-content">{name}</h4>
        <span className="rounded px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: tint, color }}>{flagLabel}</span>
        {fa.effect_size_label && fa.effect_size_label !== "trivial" && (
          <span className="text-xs text-content-secondary">({fa.effect_size_label} effect)</span>
        )}
      </div>
      <CallRateBar radRate={fa.observed_call_rate} benchRate={fa.benchmark_rate} flagType={flagType} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
        <ConfusionMatrix cm={fa.confusion_matrix} />
        <PosteriorStrip radPosterior={radPosterior} basePosterior={basePosterior} label={`Posterior: ${metricLabel}`} />
      </div>
      {rec && (
        <p className="mt-3 border-t border-edge pt-2 text-sm italic text-content-secondary">
          <span className="font-semibold not-italic">Recommendation:</span> {rec}
        </p>
      )}
    </div>
  );
}
