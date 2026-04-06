import { useMemo } from "react";
import { analysisResults, type AnalysisResults, type FindingAnalysis, type RadiologistAnalysis } from "@/data/mock-data";
import { classifyFindings, type ClassifiedFindings } from "@/utils/classify";

export interface Radiologist {
  id: string;
  name: string;
}

export interface ProcessedData {
  raw: AnalysisResults;
  metadata: AnalysisResults["metadata"];
  radiologists: Radiologist[];
  classifiedByRad: Record<string, ClassifiedFindings>;
  analysesByRadFinding: Record<string, Record<string, FindingAnalysis>>;
  baselineAnalyses: Record<string, FindingAnalysis>;
}

function processData(raw: AnalysisResults): ProcessedData {
  const radiologists: Radiologist[] = raw.radiologist_analyses.map((ra) => ({
    id: ra.radiologist_id,
    name: ra.radiologist_name,
  }));

  const classifiedByRad: Record<string, ClassifiedFindings> = {};
  const analysesByRadFinding: Record<string, Record<string, FindingAnalysis>> = {};

  for (const ra of raw.radiologist_analyses) {
    classifiedByRad[ra.radiologist_id] = classifyFindings(ra);
    const byFinding: Record<string, FindingAnalysis> = {};
    for (const fa of ra.finding_analyses) {
      byFinding[fa.finding] = fa;
    }
    analysesByRadFinding[ra.radiologist_id] = byFinding;
  }

  const baselineAnalyses = analysesByRadFinding["RAD_BASELINE"] || {};

  return {
    raw,
    metadata: raw.metadata,
    radiologists,
    classifiedByRad,
    analysesByRadFinding,
    baselineAnalyses,
  };
}

export function useAnalysisData(): ProcessedData {
  return useMemo(() => processData(analysisResults), []);
}
