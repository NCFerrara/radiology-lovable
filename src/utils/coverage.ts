import { ANATOMY_GROUPS } from "./constants";

export function coveragePercent(flaggedFindings: string[]): number {
  const allFindings = ANATOMY_GROUPS.flatMap(([, findings]) => findings);
  if (allFindings.length === 0) return 100;
  const flaggedSet = new Set(flaggedFindings);
  const clean = allFindings.filter((f) => !flaggedSet.has(f));
  return Math.round((clean.length / allFindings.length) * 100);
}
