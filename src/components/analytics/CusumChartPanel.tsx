import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAnalysisData } from "@/hooks/useAnalysisData";
import { FINDING_DISPLAY_NAMES, THEME_COLORS } from "@/utils/constants";

export default function CusumChartPanel() {
  const data = useAnalysisData();
  const cm = data.raw.cusum_monitoring;

  const radIds = useMemo(() => Object.keys(cm || {}), [cm]);
  const [selectedRad, setSelectedRad] = useState(radIds[0] || "");

  const findingsForRad = useMemo(() => {
    if (!cm || !selectedRad) return [];
    const entries = cm[selectedRad];
    if (!entries) return [];
    return Object.entries(entries)
      .filter(([, entry]) => entry.breach_detected)
      .concat(Object.entries(entries).filter(([, entry]) => !entry.breach_detected).slice(0, 3))
      .map(([finding, entry]) => ({ finding, ...entry }));
  }, [cm, selectedRad]);

  const radName = data.raw.radiologist_analyses.find((r) => r.radiologist_id === selectedRad)?.radiologist_name || selectedRad;

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <select
          className="rounded border border-edge bg-surface-alt px-3 py-1.5 text-sm text-content"
          value={selectedRad}
          onChange={(e) => setSelectedRad(e.target.value)}
        >
          {radIds.map((id) => {
            const name = data.raw.radiologist_analyses.find((r) => r.radiologist_id === id)?.radiologist_name || id;
            return <option key={id} value={id}>{name}</option>;
          })}
        </select>
      </div>

      {findingsForRad.length === 0 ? (
        <p className="text-sm text-content-secondary">No CUSUM data available for {radName}.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {findingsForRad.map(({ finding, points, control_limit_h, breach_detected }) => (
            <div key={finding} className="rounded-lg border border-edge bg-surface-elevated p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold text-content">{FINDING_DISPLAY_NAMES[finding] || finding}</h4>
                {breach_detected ? (
                  <span className="rounded px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: "var(--clr-overcall-tint)", color: "var(--clr-overcall)" }}>
                    BREACH
                  </span>
                ) : (
                  <span className="rounded px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: "var(--clr-clean-tint)", color: "var(--clr-success)" }}>
                    CLEAR
                  </span>
                )}
              </div>
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={points} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <CartesianGrid stroke={THEME_COLORS.chartGrid} strokeDasharray="3 3" />
                    <XAxis dataKey="case_index" tick={{ fill: THEME_COLORS.chartAxis, fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: THEME_COLORS.chartAxis, fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: THEME_COLORS.surfaceElevated, border: `1px solid ${THEME_COLORS.border}`, color: THEME_COLORS.text, fontSize: 11 }} />
                    <ReferenceLine y={control_limit_h} stroke={THEME_COLORS.critical} strokeDasharray="4 4" label={{ value: "H", fill: THEME_COLORS.critical, fontSize: 10 }} />
                    <Area type="monotone" dataKey="cusum" stroke={breach_detected ? THEME_COLORS.overcall : THEME_COLORS.accent} fill={breach_detected ? THEME_COLORS.overcallTint : THEME_COLORS.surfaceTertiary} strokeWidth={1.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
