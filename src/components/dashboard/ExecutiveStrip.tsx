interface ExecutiveStripProps {
  readerCount: number;
  totalFindings: number;
  totalFlagged: number;
  avgScore: number;
  summary: string;
}

export default function ExecutiveStrip({ readerCount, totalFindings, totalFlagged, avgScore, summary }: ExecutiveStripProps) {
  const calibrationRate = totalFindings > 0 ? Math.round(((totalFindings - totalFlagged) / totalFindings) * 100) : 100;

  const stats = [
    { label: "Active Readers", value: String(readerCount), sub: "Non-baseline" },
    { label: "Calibration Rate", value: `${calibrationRate}%`, sub: `${totalFindings - totalFlagged}/${totalFindings} within range` },
    { label: "Flagged Findings", value: String(totalFlagged), sub: "Across all readers" },
    { label: "Avg Risk Score", value: avgScore.toFixed(1), sub: avgScore < 10 ? "Low risk" : avgScore < 20 ? "Moderate" : "Elevated" },
  ];

  return (
    <section>
      <div className="dashboard-v3-section-heading">
        <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--dashboard-v3-teal)" }}>
          Executive Summary
        </h3>
      </div>
      <p className="mb-6 text-sm" style={{ color: "var(--dashboard-v3-text-secondary)" }}>
        {summary}
      </p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="dashboard-v3-panel px-6 py-5">
            <div className="dashboard-v3-label mb-3">{s.label}</div>
            <div className="dashboard-v3-stat-value" style={{ color: "var(--dashboard-v3-text)" }}>
              {s.value}
            </div>
            <div className="mt-2 text-xs" style={{ color: "var(--dashboard-v3-text-tertiary)" }}>
              {s.sub}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
