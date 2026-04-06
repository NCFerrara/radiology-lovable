import { useAnalysisData } from "@/hooks/useAnalysisData";
import CompositeRiskCards from "./CompositeRiskCards";
import InterRaterHeatmap from "./InterRaterHeatmap";
import CusumChartPanel from "./CusumChartPanel";
import EnterpriseMetricsTable from "./EnterpriseMetricsTable";
import ExportPanel from "./ExportPanel";

export default function AnalyticsView() {
  const data = useAnalysisData();
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-1 text-xl font-bold text-content">Enterprise Analytics</h2>
        <p className="text-sm text-content-secondary">
          Advanced statistical analysis &middot; Engine v{data.metadata.engine_version} &middot;{" "}
          {data.metadata.n_cases.toLocaleString()} cases
        </p>
      </div>
      <section>
        <h3 className="mb-3 text-lg font-semibold text-content">Composite Risk Scores</h3>
        <CompositeRiskCards />
      </section>
      <section>
        <h3 className="mb-3 text-lg font-semibold text-content">Inter-Rater Reliability</h3>
        <div className="rounded-lg border border-edge bg-surface p-4">
          <InterRaterHeatmap />
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-lg font-semibold text-content">CUSUM Sequential Monitoring</h3>
        <div className="rounded-lg border border-edge bg-surface p-4">
          <CusumChartPanel />
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-lg font-semibold text-content">Enterprise Metrics</h3>
        <EnterpriseMetricsTable />
      </section>
      <ExportPanel />
    </div>
  );
}
