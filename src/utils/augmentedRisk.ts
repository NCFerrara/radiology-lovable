import type { ClassifiedFindings } from "./classify";
import type { CusumEntry } from "@/data/mock-data";

export interface AugmentedRisk {
  tier: "low" | "moderate" | "elevated" | "review";
  score: number;
  flaggedCount: number;
  cusumBreaches: number;
  topConcern: string | null;
}

interface AugmentedRiskInput {
  classifiedForRad: ClassifiedFindings;
  cusumForRad: Record<string, CusumEntry> | null;
  pairwiseKappas: number[];
}

export function computeAugmentedRisk({ classifiedForRad, cusumForRad, pairwiseKappas }: AugmentedRiskInput): AugmentedRisk {
  const flagged = [
    ...classifiedForRad.overcall,
    ...classifiedForRad.undercall,
    ...classifiedForRad.sensitivityAlerts,
  ];
  const flaggedCount = flagged.length;

  let cusumBreaches = 0;
  if (cusumForRad) {
    for (const entry of Object.values(cusumForRad)) {
      if (entry.breach_detected) cusumBreaches++;
    }
  }

  const avgKappa = pairwiseKappas.length > 0
    ? pairwiseKappas.reduce((s, v) => s + v, 0) / pairwiseKappas.length
    : 1;

  const score = flaggedCount * 3 + cusumBreaches * 5 + (1 - avgKappa) * 10;

  let tier: AugmentedRisk["tier"] = "low";
  if (score >= 25) tier = "review";
  else if (score >= 15) tier = "elevated";
  else if (score >= 8) tier = "moderate";

  const topConcern = flagged.length > 0 ? flagged[0].finding : null;

  return { tier, score, flaggedCount, cusumBreaches, topConcern };
}
