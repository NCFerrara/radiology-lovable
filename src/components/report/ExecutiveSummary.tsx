import type { RadiologistAnalysis } from "@/data/mock-data";
import type { ClassifiedFindings } from "@/utils/classify";

interface Props {
  ra: RadiologistAnalysis;
  classifiedData: ClassifiedFindings;
}

export default function ExecutiveSummary({ ra, classifiedData }: Props) {
  const s = ra.summary;
  const total = s.total_findings_analyzed;
  const nOutliers = s.total_outliers;
  const nAlerts = classifiedData.sensitivityAlerts.length;

  let text: string;
  if (nOutliers === 0 && nAlerts === 0) {
    text = `All ${total} tracked findings are within normal range. No significant deviations from institutional benchmarks were detected.`;
  } else if (nOutliers > 0 && nAlerts === 0) {
    if (s.overcall_count > 0 && s.undercall_count === 0) {
      text = `${nOutliers} of ${total} tracked findings were flagged as statistically significant outliers. All ${nOutliers} represent overcalling.`;
    } else if (s.undercall_count > 0 && s.overcall_count === 0) {
      text = `${nOutliers} of ${total} tracked findings were flagged as outliers. All ${nOutliers} represent undercalling.`;
    } else {
      text = `${nOutliers} of ${total} tracked findings were flagged. ${s.overcall_count} represent overcalling and ${s.undercall_count} represent undercalling.`;
    }
  } else if (nOutliers === 0 && nAlerts > 0) {
    text = `No findings were flagged as rate-based outliers. However, case-level analysis identified ${nAlerts} finding${nAlerts !== 1 ? "s" : ""} where detection sensitivity is substantially below institutional norms.`;
  } else {
    text = `${nOutliers} of ${total} tracked findings were flagged as rate-based outliers. Additionally, ${nAlerts} finding${nAlerts !== 1 ? "s" : ""} show sensitivity substantially below institutional norms.`;
  }

  return (
    <div className="mb-6">
      <h3 className="mb-2 text-lg font-semibold text-content">Executive Summary</h3>
      <p className="text-sm leading-relaxed text-content">{text}</p>
    </div>
  );
}
