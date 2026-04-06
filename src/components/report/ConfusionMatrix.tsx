import { COLORS } from "@/utils/constants";
import type { ConfusionMatrix as CMType } from "@/data/mock-data";

interface Props {
  cm: CMType | undefined;
}

export default function ConfusionMatrix({ cm }: Props) {
  if (!cm) return null;
  const { tp, fp, tn, fn } = cm;
  const sens = tp + fn > 0 ? tp / (tp + fn) : null;
  const spec = tn + fp > 0 ? tn / (tn + fp) : null;

  const cells = [
    { label: "TP", value: tp, bg: COLORS.tp },
    { label: "FN", value: fn, bg: COLORS.fn },
    { label: "FP", value: fp, bg: COLORS.fp },
    { label: "TN", value: tn, bg: COLORS.tn },
  ];

  return (
    <div>
      <table className="border-collapse text-sm">
        <thead>
          <tr>
            <th className="bg-surface-tertiary px-3 py-1.5 text-xs text-content"></th>
            <th className="bg-surface-tertiary px-3 py-1.5 text-xs text-content">Predicted +</th>
            <th className="bg-surface-tertiary px-3 py-1.5 text-xs text-content">Predicted &minus;</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="bg-surface-tertiary px-3 py-2 text-xs font-semibold text-content">Actual +</td>
            <td className="border border-edge px-4 py-2 text-center font-semibold text-content" style={{ backgroundColor: cells[0].bg }}>{cells[0].value}</td>
            <td className="border border-edge px-4 py-2 text-center font-semibold text-content" style={{ backgroundColor: cells[1].bg }}>{cells[1].value}</td>
          </tr>
          <tr>
            <td className="bg-surface-tertiary px-3 py-2 text-xs font-semibold text-content">Actual &minus;</td>
            <td className="border border-edge px-4 py-2 text-center font-semibold text-content" style={{ backgroundColor: cells[2].bg }}>{cells[2].value}</td>
            <td className="border border-edge px-4 py-2 text-center font-semibold text-content" style={{ backgroundColor: cells[3].bg }}>{cells[3].value}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-1 flex gap-4 text-xs text-content-secondary">
        {sens != null && <span>Sensitivity: {(sens * 100).toFixed(1)}%</span>}
        {spec != null && <span>Specificity: {(spec * 100).toFixed(1)}%</span>}
      </div>
    </div>
  );
}
