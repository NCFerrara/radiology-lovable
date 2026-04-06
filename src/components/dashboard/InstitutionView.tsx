import type { ProcessedData } from "@/hooks/useAnalysisData";
import type { AugmentedRisk } from "@/utils/augmentedRisk";
import type { ClassifiedFindings } from "@/utils/classify";
import type { FindingAnalysis } from "@/data/mock-data";
import ExecutiveStrip from "./ExecutiveStrip";
import ReaderRiskTable from "./ReaderRiskTable";
import InstitutionalHotspots from "./InstitutionalHotspots";
import StabilityCohesion from "./StabilityCohesion";

interface ReaderRow {
  rad: { id: string; name: string };
  classified: ClassifiedFindings;
  flagged: FindingAnalysis[];
  augmented: AugmentedRisk;
  postureSummary: string;
  topGroup: string | null;
}

interface InstitutionViewProps {
  readerRows: ReaderRow[];
  institutionSummary: string;
  data: ProcessedData;
}

export default function InstitutionView({ readerRows, institutionSummary, data }: InstitutionViewProps) {
  const totalFlagged = readerRows.reduce((sum, r) => sum + r.flagged.length, 0);
  const totalClean = readerRows.reduce((sum, r) => sum + (r.classified?.clean?.length || 0), 0);
  const totalFindings = totalFlagged + totalClean;
  const avgScore = readerRows.length > 0
    ? readerRows.reduce((sum, r) => sum + r.augmented.score, 0) / readerRows.length
    : 0;

  return (
    <div className="space-y-8">
      <ExecutiveStrip
        readerCount={readerRows.length}
        totalFindings={totalFindings}
        totalFlagged={totalFlagged}
        avgScore={avgScore}
        summary={institutionSummary}
      />
      <ReaderRiskTable readerRows={readerRows} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InstitutionalHotspots readerRows={readerRows} />
        <StabilityCohesion data={data} readerRows={readerRows} />
      </div>
    </div>
  );
}
