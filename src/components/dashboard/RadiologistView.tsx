import type { ProcessedData } from "@/hooks/useAnalysisData";
import type { ClassifiedFindings } from "@/utils/classify";
import type { FindingAnalysis } from "@/data/mock-data";
import type { AugmentedRisk } from "@/utils/augmentedRisk";
import PostureCard from "./PostureCard";
import ActionableFindings from "./ActionableFindings";
import BenchmarkDeviation from "./BenchmarkDeviation";
import TrendSummary from "./TrendSummary";

interface ReaderRow {
  rad: { id: string; name: string };
  classified: ClassifiedFindings;
  flagged: FindingAnalysis[];
  augmented: AugmentedRisk;
  postureSummary: string;
  topGroup: string | null;
}

interface RadiologistViewProps {
  readerRows: ReaderRow[];
  data: ProcessedData;
}

export default function RadiologistView({ readerRows, data }: RadiologistViewProps) {
  return (
    <div className="space-y-10">
      {readerRows.map(({ rad, classified, flagged, augmented, postureSummary, topGroup }) => {
        const ra = data.raw.radiologist_analyses.find((r) => r.radiologist_id === rad.id);
        if (!ra) return null;

        return (
          <div key={rad.id} className="space-y-6">
            <div className="dashboard-v3-section-heading">
              <h3 className="text-lg font-semibold" style={{ color: "var(--dashboard-v3-text)" }}>
                {rad.name}
              </h3>
            </div>

            <PostureCard
              classified={classified}
              augmented={augmented}
              summary={postureSummary}
              compositeRisk={ra.composite_risk}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ActionableFindings flagged={flagged} radId={rad.id} />
              <BenchmarkDeviation
                classified={classified}
                analyses={data.analysesByRadFinding[rad.id] || {}}
              />
            </div>

            <TrendSummary
              classified={classified}
              augmented={augmented}
              topGroup={topGroup}
            />
          </div>
        );
      })}
    </div>
  );
}
