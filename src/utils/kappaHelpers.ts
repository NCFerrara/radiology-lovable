import type { InterRaterEntry } from "@/data/mock-data";

export function extractPairwiseKappasForRad(
  interRater: Record<string, InterRaterEntry> | undefined,
  radId: string
): number[] {
  if (!interRater) return [];
  const kappas: number[] = [];

  for (const entry of Object.values(interRater)) {
    const pw = entry.pairwise_kappa;
    if (radId === "RAD_BASELINE") {
      kappas.push(pw.RAD_BASELINE_vs_RAD_UNDERCALLER);
      kappas.push(pw.RAD_BASELINE_vs_RAD_OVERCALLER);
    } else if (radId === "RAD_UNDERCALLER") {
      kappas.push(pw.RAD_BASELINE_vs_RAD_UNDERCALLER);
      kappas.push(pw.RAD_UNDERCALLER_vs_RAD_OVERCALLER);
    } else if (radId === "RAD_OVERCALLER") {
      kappas.push(pw.RAD_BASELINE_vs_RAD_OVERCALLER);
      kappas.push(pw.RAD_UNDERCALLER_vs_RAD_OVERCALLER);
    }
  }

  return kappas;
}
