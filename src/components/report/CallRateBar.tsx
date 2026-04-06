import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from "recharts";
import { COLORS, THEME_COLORS } from "@/utils/constants";

interface Props {
  radRate: number;
  benchRate: number;
  flagType: string;
}

export default function CallRateBar({ radRate, benchRate, flagType }: Props) {
  const data = [
    { name: "Benchmark", value: benchRate },
    { name: "Your Rate", value: radRate },
  ];
  const barColor = flagType === "overcall" ? COLORS.overcall : COLORS.undercall;
  const maxVal = Math.max(radRate, benchRate) * 1.3 + 0.02;
  const formatPct = (v: number) => `${(v * 100).toFixed(1)}%`;

  return (
    <div className="w-full" style={{ height: 80 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 50, top: 5, bottom: 5 }}>
          <XAxis type="number" domain={[0, maxVal]} tickFormatter={formatPct} hide />
          <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 12, fill: THEME_COLORS.textSecondary }} />
          <Bar dataKey="value" barSize={20}>
            <Cell fill={COLORS.baseline} />
            <Cell fill={barColor} />
            <LabelList dataKey="value" position="right" formatter={formatPct} style={{ fill: THEME_COLORS.text, fontSize: 11 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
