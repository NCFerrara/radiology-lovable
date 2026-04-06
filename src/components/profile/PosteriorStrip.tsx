import { useMemo } from "react";
import { betaPdf } from "@/utils/beta";
import { COLORS, THEME_COLORS } from "@/utils/constants";
import type { BayesianPosterior } from "@/data/mock-data";

interface Props {
  radPosterior?: BayesianPosterior;
  basePosterior?: BayesianPosterior;
  label: string | null;
  height?: number;
}

export default function PosteriorStrip({ radPosterior, basePosterior, label, height = 150 }: Props) {
  const width = 500;
  const padding = { top: 18, bottom: 32, left: 12, right: 12 };
  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  const { xMin, xMax } = useMemo(() => {
    const cis: number[] = [];
    if (radPosterior?.ci_95) cis.push(...radPosterior.ci_95);
    if (basePosterior?.ci_95) cis.push(...basePosterior.ci_95);
    if (cis.length === 0) return { xMin: 0, xMax: 1 };
    const lo = Math.min(...cis);
    const hi = Math.max(...cis);
    const span = hi - lo;
    const pad = Math.max(span * 1.5, 0.05);
    return { xMin: Math.max(0, lo - pad), xMax: Math.min(1, hi + pad) };
  }, [radPosterior, basePosterior]);

  const curves = useMemo(() => {
    const n = 300;
    const makeCurve = (post?: BayesianPosterior) => {
      if (!post) return [];
      const points: { x: number; y: number }[] = [];
      for (let i = 0; i <= n; i++) {
        const x = xMin + (i / n) * (xMax - xMin);
        const xc = Math.max(0.001, Math.min(0.999, x));
        points.push({ x: xc, y: betaPdf(xc, post.alpha, post.beta) });
      }
      return points;
    };
    return { base: makeCurve(basePosterior), rad: makeCurve(radPosterior) };
  }, [radPosterior, basePosterior, xMin, xMax]);

  const maxY = useMemo(() => {
    const allY = [...curves.base.map((p) => p.y), ...curves.rad.map((p) => p.y)];
    return Math.max(...allY, 1);
  }, [curves]);

  const xToSvg = (x: number) => padding.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const yToSvg = (y: number) => padding.top + plotH - (y / maxY) * plotH;
  const toSvgCoords = (points: { x: number; y: number }[]) => points.map((p) => `${xToSvg(p.x)},${yToSvg(p.y)}`);

  const makePath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return "";
    const coords = toSvgCoords(points);
    const baselineY = padding.top + plotH;
    return `M ${xToSvg(points[0].x)},${baselineY} L ${coords.join(" L ")} L ${xToSvg(points[points.length - 1].x)},${baselineY} Z`;
  };

  const ticks = useMemo(() => {
    const range = xMax - xMin;
    let step: number;
    if (range <= 0.1) step = 0.02;
    else if (range <= 0.3) step = 0.05;
    else if (range <= 0.6) step = 0.1;
    else step = 0.25;
    const result: number[] = [];
    let t = Math.ceil(xMin / step) * step;
    while (t <= xMax) { result.push(t); t += step; }
    return result;
  }, [xMin, xMax]);

  return (
    <div>
      {label && <div className="mb-1 text-sm font-semibold text-content">{label}</div>}
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: width }}>
        {curves.base.length > 0 && <path d={makePath(curves.base)} fill={COLORS.baseline} opacity={0.3} />}
        {curves.base.length > 0 && <polyline points={toSvgCoords(curves.base).join(" ")} fill="none" stroke={COLORS.baseline} strokeWidth={1.5} />}
        {curves.rad.length > 0 && <path d={makePath(curves.rad)} fill={COLORS.posterior} opacity={0.45} />}
        {curves.rad.length > 0 && <polyline points={toSvgCoords(curves.rad).join(" ")} fill="none" stroke={COLORS.posterior} strokeWidth={2} />}
        {radPosterior?.ci_95 && (
          <>
            <line x1={xToSvg(radPosterior.ci_95[0])} y1={padding.top} x2={xToSvg(radPosterior.ci_95[0])} y2={padding.top + plotH} stroke={COLORS.posterior} strokeDasharray="4,3" strokeWidth={1} opacity={0.7} />
            <line x1={xToSvg(radPosterior.ci_95[1])} y1={padding.top} x2={xToSvg(radPosterior.ci_95[1])} y2={padding.top + plotH} stroke={COLORS.posterior} strokeDasharray="4,3" strokeWidth={1} opacity={0.7} />
            <line x1={xToSvg(radPosterior.mean)} y1={padding.top} x2={xToSvg(radPosterior.mean)} y2={padding.top + plotH} stroke={COLORS.posterior} strokeWidth={1.5} opacity={0.9} />
          </>
        )}
        <line x1={padding.left} y1={padding.top + plotH} x2={padding.left + plotW} y2={padding.top + plotH} stroke={THEME_COLORS.border} strokeWidth={1} />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={xToSvg(t)} y1={padding.top + plotH} x2={xToSvg(t)} y2={padding.top + plotH + 4} stroke={THEME_COLORS.border} strokeWidth={1} />
            <text x={xToSvg(t)} y={height - 8} textAnchor="middle" fontSize={11} fill={THEME_COLORS.textSecondary}>
              {(t * 100).toFixed(0)}%
            </text>
          </g>
        ))}
        <rect x={padding.left + 8} y={padding.top - 2} width={10} height={10} rx={2} fill={COLORS.baseline} opacity={0.5} />
        <text x={padding.left + 22} y={padding.top + 8} fontSize={10} fill={THEME_COLORS.textSecondary}>Baseline</text>
        <rect x={padding.left + 78} y={padding.top - 2} width={10} height={10} rx={2} fill={COLORS.posterior} opacity={0.6} />
        <text x={padding.left + 92} y={padding.top + 8} fontSize={10} fill={THEME_COLORS.textSecondary}>This Radiologist</text>
      </svg>
      {radPosterior?.ci_95 && (
        <div className="mt-1 text-xs text-content-secondary">
          Mean: {(radPosterior.mean * 100).toFixed(1)}% &middot; 95% CI: [{(radPosterior.ci_95[0] * 100).toFixed(1)}%, {(radPosterior.ci_95[1] * 100).toFixed(1)}%]
        </div>
      )}
    </div>
  );
}
