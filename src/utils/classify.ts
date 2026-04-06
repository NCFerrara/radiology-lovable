import type { FindingAnalysis, RadiologistAnalysis } from "@/data/mock-data";

export interface ClassifiedFindings {
  overcall: FindingAnalysis[];
  undercall: FindingAnalysis[];
  sensitivityAlerts: FindingAnalysis[];
  clean: FindingAnalysis[];
}

export function classifyFindings(ra: RadiologistAnalysis): ClassifiedFindings {
  const overcall: FindingAnalysis[] = [];
  const undercall: FindingAnalysis[] = [];
  const sensitivityAlerts: FindingAnalysis[] = [];
  const clean: FindingAnalysis[] = [];

  for (const fa of ra.finding_analyses) {
    if (fa.is_outlier && fa.direction === "over") {
      overcall.push(fa);
    } else if (fa.is_outlier && fa.direction === "under") {
      undercall.push(fa);
    } else if (fa.sensitivity < 0.8 && fa.effect_size_abs >= 0.2) {
      sensitivityAlerts.push(fa);
    } else {
      clean.push(fa);
    }
  }

  return { overcall, undercall, sensitivityAlerts, clean };
}
