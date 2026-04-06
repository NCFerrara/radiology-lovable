import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FINDING_DISPLAY_NAMES, THEME_COLORS } from "@/utils/constants";
import type { FindingAnalysis } from "@/data/mock-data";
import type { ClassifiedFindings } from "@/utils/classify";

const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

interface Props {
  classifiedData: ClassifiedFindings;
  analysesByRadFinding: Record<string, FindingAnalysis>;
  baselineAnalyses: Record<string, FindingAnalysis>;
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function seededRandom(seed: number) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => { state = (state * 16807) % 2147483647; return (state - 1) / 2147483646; };
}

function clampRate(v: number) { return Math.max(0, Math.min(1, v)); }
function formatPercent(v: number | null | undefined, digits = 1) { if (v == null) return "N/A"; return `${(v * 100).toFixed(digits)}%`; }

function generateMockHistory(finding: string, currentRate: number, benchmarkRate: number, isFlagged: boolean) {
  const random = seededRandom(hashString(`${finding}:${currentRate}:${benchmarkRate}`));
  const gap = currentRate - benchmarkRate;
  return MONTHS.map((month, index) => {
    const progress = index / (MONTHS.length - 1);
    let rate: number;
    if (isFlagged) {
      const startRate = clampRate(currentRate + gap * 1.8);
      const easedProgress = 1 - (1 - progress) * (1 - progress);
      rate = clampRate(startRate + (currentRate - startRate) * easedProgress + (random() - 0.5) * 0.008);
    } else {
      rate = clampRate(currentRate + (random() - 0.5) * 0.006);
    }
    if (index === MONTHS.length - 1) rate = clampRate(currentRate);
    return { month, rate: Number(rate.toFixed(4)), benchmark: benchmarkRate };
  });
}

function detectTrend(history: { rate: number }[], benchmarkRate: number): string {
  if (!history?.length) return "stable";
  const firstHalf = history.slice(0, 3);
  const secondHalf = history.slice(3);
  const avg = (arr: { rate: number }[]) => arr.reduce((s, p) => s + Math.abs(p.rate - benchmarkRate), 0) / arr.length;
  const delta = avg(firstHalf) - avg(secondHalf);
  if (delta > 0.005) return "improving";
  if (delta < -0.005) return "worsening";
  return "stable";
}

const TREND_CONFIG: Record<string, { label: string; icon: string; color: string; tint: string }> = {
  improving: { label: "Improving", icon: "\u2191", color: THEME_COLORS.success, tint: THEME_COLORS.cleanTint },
  stable: { label: "Stable", icon: "\u2014", color: THEME_COLORS.textSecondary, tint: THEME_COLORS.surfaceTertiary },
  worsening: { label: "Needs Attention", icon: "\u2193", color: THEME_COLORS.critical, tint: THEME_COLORS.overcallTint },
};

function TrendBadge({ trend, compact = false }: { trend: string; compact?: boolean }) {
  const config = TREND_CONFIG[trend] || TREND_CONFIG.stable;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"}`}
      style={{ color: config.color, backgroundColor: config.tint }}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}

export default function ProgressOverTime({ classifiedData, analysesByRadFinding, baselineAnalyses }: Props) {
  const [showClean, setShowClean] = useState(false);

  const flagTypeByFinding: Record<string, string> = {};
  for (const f of classifiedData.overcall || []) flagTypeByFinding[f.finding] = "overcall";
  for (const f of classifiedData.undercall || []) flagTypeByFinding[f.finding] = "undercall";
  for (const f of classifiedData.sensitivityAlerts || []) flagTypeByFinding[f.finding] = "sensitivity_alert";

  const orderedEntries = useMemo(() => {
    const source = Object.values(analysesByRadFinding || {});
    const seen = new Set<string>();
    return source.flatMap((entry) => {
      if (!entry?.finding || seen.has(entry.finding)) return [];
      seen.add(entry.finding);
      const bl = baselineAnalyses?.[entry.finding];
      return [{
        ...entry,
        benchmark_rate: entry.benchmark_rate ?? bl?.observed_call_rate ?? 0,
        flagType: flagTypeByFinding[entry.finding] || "clean",
      }];
    });
  }, [analysesByRadFinding, baselineAnalyses, flagTypeByFinding]);

  const histories = useMemo(() => {
    const h: Record<string, ReturnType<typeof generateMockHistory>> = {};
    for (const entry of orderedEntries) {
      h[entry.finding] = generateMockHistory(entry.finding, entry.observed_call_rate ?? 0, entry.benchmark_rate ?? 0, entry.flagType !== "clean");
    }
    return h;
  }, [orderedEntries]);

  const trendsByFinding = useMemo(() => {
    const t: Record<string, string> = {};
    for (const entry of orderedEntries) {
      t[entry.finding] = detectTrend(histories[entry.finding], entry.benchmark_rate ?? 0);
    }
    return t;
  }, [histories, orderedEntries]);

  const flaggedEntries = orderedEntries.filter((e) => e.flagType !== "clean");
  const cleanEntries = orderedEntries.filter((e) => e.flagType === "clean");

  const flaggedTrends = flaggedEntries.map((e) => trendsByFinding[e.finding] || "stable");
  const overallTrend = flaggedTrends.length === 0 ? "stable" :
    flaggedTrends.filter((t) => t === "improving").length > flaggedTrends.filter((t) => t === "worsening").length ? "improving" :
    flaggedTrends.filter((t) => t === "worsening").length > flaggedTrends.filter((t) => t === "improving").length ? "worsening" : "stable";

  if (!orderedEntries.length) return null;

  const FLAG_LINE_COLORS: Record<string, string> = {
    overcall: THEME_COLORS.overcall,
    undercall: THEME_COLORS.accent,
    sensitivity_alert: THEME_COLORS.accent,
    clean: "#4da8da",
  };

  return (
    <section className="mb-8">
      <h3 className="mb-3 text-lg font-semibold text-content">Progress Over Time</h3>
      <div className="rounded-2xl border border-edge bg-surface-elevated px-5 py-4 mb-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <TrendBadge trend={overallTrend} />
          <span className="text-sm text-content-muted">6-month trend</span>
        </div>
        <p className="text-sm leading-relaxed text-content-secondary">
          {flaggedEntries.length === 0
            ? "No flagged findings showing sustained drift."
            : `${flaggedEntries.length} flagged finding${flaggedEntries.length > 1 ? "s" : ""} tracked over the last 6 months.`}
        </p>
      </div>

      {flaggedEntries.length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          {flaggedEntries.map((entry) => {
            const history = histories[entry.finding];
            const trend = trendsByFinding[entry.finding];
            const lineColor = FLAG_LINE_COLORS[entry.flagType] || THEME_COLORS.accent;
            const values = history.flatMap((p) => [p.rate, p.benchmark]);
            const min = Math.min(...values);
            const max = Math.max(...values);
            const pad = Math.max((max - min) * 0.2, 0.01);

            return (
              <article key={entry.finding} className="rounded-xl border border-edge bg-surface-elevated p-4">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h4 className="text-base font-semibold text-content">{FINDING_DISPLAY_NAMES[entry.finding] || entry.finding}</h4>
                  <TrendBadge trend={trend} compact />
                </div>
                <div className="h-[180px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history} margin={{ top: 10, right: 12, left: 6, bottom: 4 }}>
                      <CartesianGrid stroke={THEME_COLORS.chartGrid} strokeDasharray="3 3" vertical />
                      <XAxis dataKey="month" axisLine={{ stroke: THEME_COLORS.chartAxis }} tickLine={{ stroke: THEME_COLORS.chartAxis }} tick={{ fill: THEME_COLORS.chartAxis, fontSize: 11 }} />
                      <YAxis axisLine={{ stroke: THEME_COLORS.chartAxis }} tickLine={{ stroke: THEME_COLORS.chartAxis }} tick={{ fill: THEME_COLORS.chartAxis, fontSize: 11 }} tickFormatter={(v: number) => formatPercent(v)} domain={[clampRate(min - pad), clampRate(max + pad)]} width={48} />
                      <Tooltip contentStyle={{ backgroundColor: THEME_COLORS.surfaceElevated, border: `1px solid ${THEME_COLORS.border}`, color: THEME_COLORS.text, fontSize: 12 }} formatter={(v: number) => formatPercent(v)} />
                      <ReferenceLine y={entry.benchmark_rate} stroke={THEME_COLORS.border} strokeDasharray="4 4" />
                      <Line type="monotone" dataKey="rate" stroke={lineColor} strokeWidth={2.5} dot={{ r: 3.5, fill: lineColor, strokeWidth: 0 }} activeDot={{ r: 4.5, fill: lineColor, strokeWidth: 0 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl border border-edge bg-surface-elevated">
        <button type="button" className="flex w-full items-center justify-between px-4 py-3 text-left" onClick={() => setShowClean((v) => !v)}>
          <span className="text-sm font-semibold text-content">{cleanEntries.length} finding{cleanEntries.length === 1 ? "" : "s"} stable over 6 months</span>
          <span className="text-sm text-content-secondary">{showClean ? "Hide" : "Show"}</span>
        </button>
        {showClean && (
          <div className="border-t border-edge px-4 pb-4 pt-3">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-edge text-content-secondary">
                    <th className="py-2 text-left font-medium">Finding</th>
                    <th className="py-2 text-left font-medium">Trend</th>
                    <th className="py-2 text-right font-medium">Rate</th>
                    <th className="py-2 text-right font-medium">Benchmark</th>
                  </tr>
                </thead>
                <tbody>
                  {cleanEntries.map((entry) => (
                    <tr key={entry.finding} className="border-b border-edge-muted last:border-b-0">
                      <td className="py-2 pr-4 text-content">{FINDING_DISPLAY_NAMES[entry.finding] || entry.finding}</td>
                      <td className="py-2 pr-4"><TrendBadge trend={trendsByFinding[entry.finding]} compact /></td>
                      <td className="py-2 pr-4 text-right text-content">{formatPercent(entry.observed_call_rate)}</td>
                      <td className="py-2 text-right text-content-secondary">{formatPercent(entry.benchmark_rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
