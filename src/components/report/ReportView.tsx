import { useParams, Link } from "react-router-dom";
import { useAnalysisData } from "@/hooks/useAnalysisData";
import ExecutiveSummary from "./ExecutiveSummary";
import FlaggedFindingCard from "./FlaggedFindingCard";
import CleanFindingsTable from "./CleanFindingsTable";
import ProgressOverTime from "./ProgressOverTime";

export default function ReportView() {
  const { radiologistId } = useParams();
  const data = useAnalysisData();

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
  const { overcall, undercall, sensitivityAlerts, clean } = classified;

  return (
    <div>
      <div className="mb-6 border-b-2 border-[var(--clr-accent)] pb-3">
        <h2 className="text-xl font-bold text-content">Diagnostic Calibration Report</h2>
        <div className="mt-1 text-sm text-content-secondary">
          <span className="font-medium text-content">{ra.radiologist_name}</span>
          {" \u00B7 "}
          {data.metadata.n_cases.toLocaleString()} cases
          {" \u00B7 "}
          Benchmark: Institutional peer average
        </div>
      </div>

      <ProgressOverTime
        classifiedData={classified}
        analysesByRadFinding={data.analysesByRadFinding[radiologistId]}
        baselineAnalyses={data.baselineAnalyses}
      />
      <ExecutiveSummary ra={ra} classifiedData={classified} />

      {(overcall.length > 0 || undercall.length > 0 || sensitivityAlerts.length > 0) && (
        <div className="mb-6">
          <h3 className="mb-3 text-lg font-semibold text-content">Flagged Finding Details</h3>
          {overcall.map((fa) => (
            <FlaggedFindingCard key={fa.finding} fa={fa} flagType="overcall" flagLabel="OVERCALLING" baselineFa={data.baselineAnalyses[fa.finding]} />
          ))}
          {undercall.map((fa) => (
            <FlaggedFindingCard key={fa.finding} fa={fa} flagType="undercall" flagLabel="UNDERCALLING" baselineFa={data.baselineAnalyses[fa.finding]} />
          ))}
          {sensitivityAlerts.map((fa) => (
            <FlaggedFindingCard key={fa.finding} fa={fa} flagType="sensitivity_alert" flagLabel="LOW DETECTION RATE" baselineFa={data.baselineAnalyses[fa.finding]} />
          ))}
        </div>
      )}

      <CleanFindingsTable cleanFindings={clean} />
    </div>
  );
}
