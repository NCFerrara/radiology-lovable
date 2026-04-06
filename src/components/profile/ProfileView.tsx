import { useParams, Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useAnalysisData } from "@/hooks/useAnalysisData";
import { ANATOMY_GROUPS, FINDING_DISPLAY_NAMES } from "@/utils/constants";
import type { FindingAnalysis } from "@/data/mock-data";
import type { ClassifiedFindings } from "@/utils/classify";
import PosteriorStrip from "./PosteriorStrip";
import CIOverlapBadge from "./CIOverlapBadge";
import ProfileSummaryCard from "./ProfileSummaryCard";
import ProfileFindingCard from "./ProfileFindingCard";

function getMetricForFinding(finding: string, classifiedData: ClassifiedFindings) {
  if (classifiedData.overcall.some((f) => f.finding === finding)) {
    return { key: "specificity_posterior" as const, label: "Specificity" };
  }
  if (classifiedData.undercall.some((f) => f.finding === finding)) {
    return { key: "sensitivity_posterior" as const, label: "Sensitivity" };
  }
  if (classifiedData.sensitivityAlerts.some((f) => f.finding === finding)) {
    return { key: "sensitivity_posterior" as const, label: "Sensitivity" };
  }
  return { key: "call_rate_posterior" as const, label: "Call Rate" };
}

export default function ProfileView() {
  const { radiologistId } = useParams();
  const data = useAnalysisData();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [location.hash]);

  if (!data || !radiologistId) return null;

  const ra = data.raw.radiologist_analyses.find((r) => r.radiologist_id === radiologistId);
  if (!ra) {
    return (
      <div className="text-center py-12">
        <h2 className="mb-2 text-xl font-bold text-critical">Radiologist not found</h2>
        <p className="mb-4 text-content-secondary">ID: {radiologistId}</p>
        <Link to="/" className="text-[var(--clr-accent)] underline">Back to Dashboard</Link>
      </div>
    );
  }

  const classified = data.classifiedByRad[radiologistId];
  const overcall = classified?.overcall || [];
  const undercall = classified?.undercall || [];
  const sensitivityAlerts = classified?.sensitivityAlerts || [];
  const radAnalyses = data.analysesByRadFinding[radiologistId] || {};
  const baselineAnalyses = data.baselineAnalyses;
  const totalFindings = ra.summary?.total_findings_analyzed || ra.finding_analyses?.length || 0;

  const flaggedCards = [
    ...overcall.map((fa) => ({ fa, flagType: "overcall" as const })),
    ...undercall.map((fa) => ({ fa, flagType: "undercall" as const })),
    ...sensitivityAlerts.map((fa) => ({ fa, flagType: "sensitivity_alert" as const })),
  ];
  const flaggedFindingIds = new Set(flaggedCards.map(({ fa }) => fa.finding));

  return (
    <div className="space-y-6">
      <ProfileSummaryCard ra={ra} classifiedData={classified} totalFindings={totalFindings} />

      {flaggedCards.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-content">
              Findings That Need Attention
              <span className="ml-2 text-sm font-normal text-content-secondary">
                ({flaggedCards.length})
              </span>
            </h2>
            <p className="mt-1 text-sm text-content-secondary">
              These findings show the clearest benchmark gaps for this reader.
            </p>
          </div>
          <div className="space-y-4">
            {flaggedCards.map(({ fa, flagType }) => (
              <ProfileFindingCard
                key={fa.finding}
                fa={fa}
                flagType={flagType}
                baselineFa={baselineAnalyses[fa.finding]}
              />
            ))}
          </div>
        </section>
      )}

      <div>
        <h2 className="mb-1 text-xl font-bold text-content">Posterior Density Profiles</h2>
        <p className="text-sm text-content-secondary">
          Compare this reader's posterior distributions against the baseline by anatomy and metric.
        </p>
      </div>

      {ANATOMY_GROUPS.map(([groupName, findings]) => (
        <div key={groupName} className="mb-6">
          <h3 className="mb-2 rounded bg-[var(--clr-accent-muted)] px-3 py-1.5 text-sm font-semibold text-content">
            {groupName}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {findings.map((finding) => {
              const fa = radAnalyses[finding];
              if (!fa) return null;
              const baseFa = baselineAnalyses[finding];
              const metric = getMetricForFinding(finding, classified);
              const radPosterior = fa.bayesian?.[metric.key];
              const basePosterior = baseFa?.bayesian?.[metric.key];

              return (
                <div
                  key={finding}
                  id={flaggedFindingIds.has(finding) ? `posterior-${finding}` : finding}
                  className="rounded-lg border border-edge bg-surface p-3"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-content">
                      {FINDING_DISPLAY_NAMES[finding] || finding}
                    </span>
                    <span className="text-xs text-content-muted">&mdash; {metric.label}</span>
                    <CIOverlapBadge radCi={radPosterior?.ci_95} baseCi={basePosterior?.ci_95} />
                  </div>
                  <PosteriorStrip radPosterior={radPosterior} basePosterior={basePosterior} label={null} height={150} />
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
