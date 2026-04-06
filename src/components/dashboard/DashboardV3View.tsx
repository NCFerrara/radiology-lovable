import { useMemo, useState } from "react";
import { useAnalysisData } from "@/hooks/useAnalysisData";
import { computeAugmentedRisk } from "@/utils/augmentedRisk";
import { ANATOMY_GROUPS } from "@/utils/constants";
import { extractPairwiseKappasForRad } from "@/utils/kappaHelpers";
import ViewToggle from "./ViewToggle";
import InstitutionView from "./InstitutionView";
import RadiologistView from "./RadiologistView";
import { generatePostureSummary } from "./PostureCard";

function topFlaggedAnatomyGroup(findings: { finding: string }[] = []): string | null {
  if (findings.length === 0) return null;
  const findingSet = new Set(findings.map((fa) => fa.finding));
  let bestGroup: string | null = null;
  let bestCount = 0;
  for (const [groupName, groupFindings] of ANATOMY_GROUPS) {
    const count = groupFindings.filter((f) => findingSet.has(f)).length;
    if (count > bestCount) {
      bestCount = count;
      bestGroup = groupName;
    }
  }
  return bestGroup;
}

function buildInstitutionSummary(data: ReturnType<typeof useAnalysisData>): string {
  if (!data) return "Institution calibration summary at a glance.";
  const nonBaseline = data.radiologists.filter((rad) => rad.id !== "RAD_BASELINE");
  const reviewCount = nonBaseline.filter((rad) => {
    const classifiedForRad = data.classifiedByRad[rad.id];
    if (!classifiedForRad) return false;
    const augmented = computeAugmentedRisk({
      classifiedForRad,
      cusumForRad: data.raw.cusum_monitoring?.[rad.id] ?? null,
      pairwiseKappas: extractPairwiseKappasForRad(data.raw.inter_rater_reliability, rad.id),
    });
    return augmented.tier === "elevated" || augmented.tier === "review";
  }).length;

  if (reviewCount === 0) return "All readers are tracking within expected calibration ranges. No elevated-risk postures detected.";
  return `${reviewCount} reader${reviewCount > 1 ? "s" : ""} show elevated risk postures that may warrant focused review.`;
}

export default function DashboardV3View() {
  const data = useAnalysisData();
  const [view, setView] = useState<"institution" | "radiologist">("institution");

  const nonBaseline = useMemo(
    () => data.radiologists.filter((r) => r.id !== "RAD_BASELINE"),
    [data.radiologists]
  );

  const readerRows = useMemo(() => {
    return nonBaseline.map((rad) => {
      const classified = data.classifiedByRad[rad.id];
      const flagged = [...(classified?.overcall || []), ...(classified?.undercall || []), ...(classified?.sensitivityAlerts || [])];
      const augmented = computeAugmentedRisk({
        classifiedForRad: classified,
        cusumForRad: data.raw.cusum_monitoring?.[rad.id] ?? null,
        pairwiseKappas: extractPairwiseKappasForRad(data.raw.inter_rater_reliability, rad.id),
      });
      const postureSummary = generatePostureSummary(classified, augmented);
      const topGroup = topFlaggedAnatomyGroup(flagged);

      return {
        rad,
        classified,
        flagged,
        augmented,
        postureSummary,
        topGroup,
      };
    });
  }, [nonBaseline, data]);

  const institutionSummary = useMemo(() => buildInstitutionSummary(data), [data]);

  return (
    <div className="dashboard-v3-shell min-h-[calc(100vh-120px)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="dashboard-v3-content">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold" style={{ color: "var(--dashboard-v3-text)" }}>
              Calibration Overview
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
              {data.metadata.n_cases.toLocaleString()} cases &middot; Engine v{data.metadata.engine_version}
            </p>
          </div>
          <ViewToggle view={view} onChange={setView} />
        </div>

        {view === "institution" ? (
          <InstitutionView
            readerRows={readerRows}
            institutionSummary={institutionSummary}
            data={data}
          />
        ) : (
          <RadiologistView readerRows={readerRows} data={data} />
        )}
      </div>
    </div>
  );
}
