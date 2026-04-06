// =============================================================================
// Radiology Diagnostic Calibration Dashboard — Mock Data
// Generated from analysis_results.json schema
// =============================================================================

// ---------------------------------------------------------------------------
// Type Definitions
// ---------------------------------------------------------------------------

export interface BayesianPosterior {
  alpha: number;
  beta: number;
  mean: number;
  ci_95: [number, number];
}

export interface BayesianAnalysis {
  sensitivity_posterior: BayesianPosterior;
  specificity_posterior: BayesianPosterior;
  call_rate_posterior: BayesianPosterior;
}

export interface ConfusionMatrix {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface DiagnosticOddsRatio {
  dor: number;
  log_dor: number;
  ci_95: [number, number];
}

export interface FindingAnalysis {
  finding: string;
  ground_truth_prevalence: number;
  benchmark_rate: number;
  observed_call_rate: number;
  expected_std_dev: number;
  z_score: number;
  std_devs_from_mean: number;
  deviation_direction_raw: "at" | "above" | "below";
  p_value: number;
  is_statistically_significant: boolean;
  effect_size_h: number;
  effect_size_abs: number;
  effect_size_label: "trivial" | "small" | "medium" | "large";
  is_outlier: boolean;
  direction: "none" | "over" | "under";
  confusion_matrix: ConfusionMatrix;
  sensitivity: number;
  specificity: number;
  false_positive_rate: number;
  false_negative_rate: number;
  bayesian: BayesianAnalysis;
  diagnostic_odds_ratio: DiagnosticOddsRatio;
  youdens_j: number;
  positive_predictive_value: number;
  negative_predictive_value: number;
  f1_score: number;
}

export interface CompositeRisk {
  score: number;
  level: "low" | "moderate" | "high" | "critical";
  components: {
    outlier_severity: number;
    sensitivity_deficit: number;
    specificity_deficit: number;
  };
}

export interface RadiologistSummary {
  total_findings_analyzed: number;
  total_outliers: number;
  overcall_count: number;
  undercall_count: number;
}

export interface RadiologistAnalysis {
  radiologist_id: string;
  radiologist_name: string;
  summary: RadiologistSummary;
  composite_risk: CompositeRisk;
  finding_analyses: FindingAnalysis[];
}

export interface FleissKappa {
  kappa: number;
  interpretation: string;
}

export interface PairwiseKappa {
  RAD_BASELINE_vs_RAD_UNDERCALLER: number;
  RAD_BASELINE_vs_RAD_OVERCALLER: number;
  RAD_UNDERCALLER_vs_RAD_OVERCALLER: number;
}

export interface InterRaterEntry {
  fleiss_kappa: FleissKappa;
  pairwise_kappa: PairwiseKappa;
}

export interface CusumPoint {
  case_index: number;
  cusum: number;
  error: 0 | 1;
}

export interface CusumEntry {
  target_error_rate: number;
  control_limit_h: number;
  max_cusum: number;
  min_cusum: number;
  breach_detected: boolean;
  total_errors: number;
  error_rate: number;
  points: CusumPoint[];
}

export interface Metadata {
  generated_at: string;
  n_cases: number;
  seed: number;
  significance_threshold: number;
  effect_size_threshold: number;
  findings_analyzed: number;
  radiologists_analyzed: number;
  benchmark_source: string;
  bayesian_prior: string;
  engine_version: string;
}

export interface AnalysisResults {
  metadata: Metadata;
  radiologist_analyses: RadiologistAnalysis[];
  inter_rater_reliability: Record<string, InterRaterEntry>;
  cusum_monitoring: Record<string, Record<string, CusumEntry>>;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const FINDINGS_LIST = [
  "acl_tear",
  "pcl_tear",
  "mcl_sprain",
  "lcl_injury",
  "medial_meniscus_tear",
  "lateral_meniscus_tear",
  "patella_alta",
  "hoffa_fat_pad_impingement",
  "hoffa_fat_pad_edema",
  "hoffa_fat_pad_shear_injury",
  "patellar_tendinosis",
  "quadriceps_tendinosis",
  "cartilage_defect",
  "bone_bruise",
  "stress_fracture",
  "osteochondral_lesion",
  "effusion",
  "baker_cyst",
  "synovitis",
  "tt_tg_distance_abnormal",
] as const;

// Benchmark rates for each finding (realistic knee MRI prevalence)
const BENCHMARKS: Record<string, number> = {
  acl_tear: 0.12,
  pcl_tear: 0.04,
  mcl_sprain: 0.09,
  lcl_injury: 0.03,
  medial_meniscus_tear: 0.15,
  lateral_meniscus_tear: 0.10,
  patella_alta: 0.05,
  hoffa_fat_pad_impingement: 0.06,
  hoffa_fat_pad_edema: 0.07,
  hoffa_fat_pad_shear_injury: 0.03,
  patellar_tendinosis: 0.08,
  quadriceps_tendinosis: 0.05,
  cartilage_defect: 0.11,
  bone_bruise: 0.13,
  stress_fracture: 0.04,
  osteochondral_lesion: 0.06,
  effusion: 0.14,
  baker_cyst: 0.09,
  synovitis: 0.10,
  tt_tg_distance_abnormal: 0.04,
};

// ---------------------------------------------------------------------------
// Helper to build a Bayesian block
// ---------------------------------------------------------------------------
function bayesian(
  sens: number,
  spec: number,
  callRate: number
): BayesianAnalysis {
  const post = (val: number, n: number): BayesianPosterior => {
    const alpha = 1 + Math.round(val * n);
    const beta = 1 + Math.round((1 - val) * n);
    const mean = +(alpha / (alpha + beta)).toFixed(4);
    const halfWidth = +(1.96 * Math.sqrt((mean * (1 - mean)) / (alpha + beta))).toFixed(4);
    return {
      alpha,
      beta,
      mean,
      ci_95: [
        +Math.max(0, mean - halfWidth).toFixed(4),
        +Math.min(1, mean + halfWidth).toFixed(4),
      ],
    };
  };
  return {
    sensitivity_posterior: post(sens, 200),
    specificity_posterior: post(spec, 800),
    call_rate_posterior: post(callRate, 1000),
  };
}

// ---------------------------------------------------------------------------
// RAD_BASELINE finding analyses — perfectly calibrated
// ---------------------------------------------------------------------------
function baselineFinding(finding: string): FindingAnalysis {
  const bench = BENCHMARKS[finding];
  const n = 1000;
  const tp = Math.round(bench * n * 0.96);
  const fn = Math.round(bench * n) - tp;
  const totalNeg = n - Math.round(bench * n);
  const fp = Math.round(totalNeg * 0.03);
  const tn = totalNeg - fp;
  const sens = +(tp / (tp + fn)).toFixed(4);
  const spec = +(tn / (tn + fp)).toFixed(4);
  const fpr = +(fp / (fp + tn)).toFixed(4);
  const fnr = +(fn / (fn + tp)).toFixed(4);
  const ppv = +(tp / (tp + fp)).toFixed(4);
  const npv = +(tn / (tn + fn)).toFixed(4);
  const f1 = +(2 * tp / (2 * tp + fp + fn)).toFixed(4);
  const dor = +((tp * tn) / (fp * fn || 1)).toFixed(2);

  return {
    finding,
    ground_truth_prevalence: bench,
    benchmark_rate: bench,
    observed_call_rate: bench,
    expected_std_dev: +(Math.sqrt((bench * (1 - bench)) / n)).toFixed(4),
    z_score: 0,
    std_devs_from_mean: 0,
    deviation_direction_raw: "at",
    p_value: 1.0,
    is_statistically_significant: false,
    effect_size_h: 0,
    effect_size_abs: 0,
    effect_size_label: "trivial",
    is_outlier: false,
    direction: "none",
    confusion_matrix: { tp, fp, tn, fn },
    sensitivity: sens,
    specificity: spec,
    false_positive_rate: fpr,
    false_negative_rate: fnr,
    bayesian: bayesian(sens, spec, bench),
    diagnostic_odds_ratio: {
      dor,
      log_dor: +Math.log(dor).toFixed(4),
      ci_95: [+(dor * 0.6).toFixed(2), +(dor * 1.5).toFixed(2)],
    },
    youdens_j: +(sens + spec - 1).toFixed(4),
    positive_predictive_value: ppv,
    negative_predictive_value: npv,
    f1_score: f1,
  };
}

// ---------------------------------------------------------------------------
// RAD_UNDERCALLER finding analyses — slight under-reading tendency
// ---------------------------------------------------------------------------
function undercallerFinding(finding: string): FindingAnalysis {
  const bench = BENCHMARKS[finding];
  const n = 1000;
  // Slightly lower call rate (under-reading) for most findings
  const callRateOffset =
    finding === "patella_alta"
      ? -0.018
      : finding === "hoffa_fat_pad_impingement"
        ? -0.02
        : finding === "tt_tg_distance_abnormal"
          ? -0.016
          : -(Math.random() * 0.012 + 0.002);
  const observedRate = +(bench + callRateOffset).toFixed(4);
  const stdDev = +(Math.sqrt((bench * (1 - bench)) / n)).toFixed(4);
  const zScore = +((observedRate - bench) / stdDev).toFixed(2);
  const absZ = Math.abs(zScore);
  // Approximate two-tailed p-value from z
  const pVal = absZ > 3.5 ? 0.0004 : absZ > 3 ? 0.0027 : absZ > 2.5 ? 0.0124 : absZ > 2 ? 0.0456 : absZ > 1.5 ? 0.1336 : absZ > 1 ? 0.3173 : 1.0;
  const isSig = pVal < 0.05;
  const effectH = +(2 * (Math.asin(Math.sqrt(observedRate)) - Math.asin(Math.sqrt(bench)))).toFixed(4);
  const absEffect = +Math.abs(effectH).toFixed(4);
  const effectLabel: FindingAnalysis["effect_size_label"] =
    absEffect >= 0.8 ? "large" : absEffect >= 0.5 ? "medium" : absEffect >= 0.2 ? "small" : "trivial";

  // Sensitivity is lower for undercaller (misses some positives)
  const sensBase =
    finding === "patella_alta" ? 0.74
    : finding === "hoffa_fat_pad_impingement" ? 0.72
    : finding === "tt_tg_distance_abnormal" ? 0.70
    : 0.80 + Math.random() * 0.12;
  const sens = +sensBase.toFixed(4);
  const tp = Math.round(bench * n * sens);
  const fn = Math.round(bench * n) - tp;
  const totalNeg = n - Math.round(bench * n);
  const fp = Math.round(totalNeg * 0.025);
  const tn = totalNeg - fp;
  const spec = +(tn / (tn + fp)).toFixed(4);
  const fpr = +(fp / (fp + tn)).toFixed(4);
  const fnr = +(fn / (fn + tp)).toFixed(4);
  const ppv = +(tp / (tp + fp)).toFixed(4);
  const npv = +(tn / (tn + fn)).toFixed(4);
  const f1 = +(2 * tp / (2 * tp + fp + fn)).toFixed(4);
  const dor = +((tp * tn) / (fp * fn || 1)).toFixed(2);

  return {
    finding,
    ground_truth_prevalence: bench,
    benchmark_rate: bench,
    observed_call_rate: +Math.max(0.005, observedRate).toFixed(4),
    expected_std_dev: stdDev,
    z_score: zScore,
    std_devs_from_mean: +absZ.toFixed(2),
    deviation_direction_raw: zScore === 0 ? "at" : zScore > 0 ? "above" : "below",
    p_value: +pVal.toFixed(4),
    is_statistically_significant: isSig,
    effect_size_h: effectH,
    effect_size_abs: absEffect,
    effect_size_label: effectLabel,
    is_outlier: false, // Undercaller has 0 outliers
    direction: "none",
    confusion_matrix: { tp, fp, tn, fn },
    sensitivity: sens,
    specificity: spec,
    false_positive_rate: fpr,
    false_negative_rate: fnr,
    bayesian: bayesian(sens, spec, observedRate),
    diagnostic_odds_ratio: {
      dor,
      log_dor: +Math.log(dor).toFixed(4),
      ci_95: [+(dor * 0.55).toFixed(2), +(dor * 1.4).toFixed(2)],
    },
    youdens_j: +(sens + spec - 1).toFixed(4),
    positive_predictive_value: ppv,
    negative_predictive_value: npv,
    f1_score: f1,
  };
}

// ---------------------------------------------------------------------------
// RAD_OVERCALLER finding analyses — over-reads 4 specific findings
// ---------------------------------------------------------------------------
const OVERCALL_OUTLIERS = new Set([
  "patellar_tendinosis",
  "quadriceps_tendinosis",
  "effusion",
  "synovitis",
]);

function overcallerFinding(finding: string): FindingAnalysis {
  const bench = BENCHMARKS[finding];
  const n = 1000;
  const isOutlier = OVERCALL_OUTLIERS.has(finding);

  // Outlier findings have large positive deviation; others have small positive deviation
  const callRateOffset = isOutlier
    ? 0.04 + Math.random() * 0.02
    : Math.random() * 0.008;
  const observedRate = +(bench + callRateOffset).toFixed(4);
  const stdDev = +(Math.sqrt((bench * (1 - bench)) / n)).toFixed(4);
  const zScore = +((observedRate - bench) / stdDev).toFixed(2);
  const absZ = Math.abs(zScore);
  const pVal = isOutlier
    ? +(0.0001 + Math.random() * 0.005).toFixed(4)
    : absZ > 2 ? 0.0456 : absZ > 1.5 ? 0.1336 : absZ > 1 ? 0.3173 : 1.0;
  const isSig = pVal < 0.05;
  const effectH = +(2 * (Math.asin(Math.sqrt(observedRate)) - Math.asin(Math.sqrt(bench)))).toFixed(4);
  const absEffect = +Math.abs(effectH).toFixed(4);
  const effectLabel: FindingAnalysis["effect_size_label"] =
    isOutlier ? "large" : absEffect >= 0.5 ? "medium" : absEffect >= 0.2 ? "small" : "trivial";

  // Overcaller has good sensitivity (catches things) but lower specificity on outlier findings
  const sens = isOutlier ? +(0.95 + Math.random() * 0.04).toFixed(4) : +(0.93 + Math.random() * 0.05).toFixed(4);
  const specBase = isOutlier ? 0.88 + Math.random() * 0.04 : 0.94 + Math.random() * 0.03;
  const tp = Math.round(bench * n * sens);
  const fn = Math.round(bench * n) - tp;
  const totalNeg = n - Math.round(bench * n);
  const fpRate = isOutlier ? 0.07 + Math.random() * 0.04 : 0.03 + Math.random() * 0.01;
  const fp = Math.round(totalNeg * fpRate);
  const tn = totalNeg - fp;
  const spec = +(tn / (tn + fp)).toFixed(4);
  const fpr = +(fp / (fp + tn)).toFixed(4);
  const fnr = +(fn / (fn + tp)).toFixed(4);
  const ppv = +(tp / (tp + fp)).toFixed(4);
  const npv = +(tn / (tn + fn)).toFixed(4);
  const f1 = +(2 * tp / (2 * tp + fp + fn)).toFixed(4);
  const dor = +((tp * tn) / (fp * fn || 1)).toFixed(2);

  return {
    finding,
    ground_truth_prevalence: bench,
    benchmark_rate: bench,
    observed_call_rate: observedRate,
    expected_std_dev: stdDev,
    z_score: zScore,
    std_devs_from_mean: +absZ.toFixed(2),
    deviation_direction_raw: zScore === 0 ? "at" : zScore > 0 ? "above" : "below",
    p_value: +pVal.toFixed(4),
    is_statistically_significant: isSig,
    effect_size_h: effectH,
    effect_size_abs: absEffect,
    effect_size_label: effectLabel,
    is_outlier: isOutlier,
    direction: isOutlier ? "over" : "none",
    confusion_matrix: { tp, fp, tn, fn },
    sensitivity: sens,
    specificity: spec,
    false_positive_rate: fpr,
    false_negative_rate: fnr,
    bayesian: bayesian(sens, spec, observedRate),
    diagnostic_odds_ratio: {
      dor,
      log_dor: +Math.log(dor).toFixed(4),
      ci_95: [+(dor * 0.5).toFixed(2), +(dor * 1.45).toFixed(2)],
    },
    youdens_j: +(sens + spec - 1).toFixed(4),
    positive_predictive_value: ppv,
    negative_predictive_value: npv,
    f1_score: f1,
  };
}

// ---------------------------------------------------------------------------
// CUSUM helpers
// ---------------------------------------------------------------------------
function cusumPoints(
  breached: boolean,
  targetErrorRate: number
): CusumPoint[] {
  const pts: CusumPoint[] = [];
  let cusum = 0;
  for (let i = 0; i < 20; i++) {
    // For breached: errors accumulate faster than target
    // For non-breached: errors stay near target
    const errorProb = breached ? targetErrorRate * 2.5 : targetErrorRate * 0.7;
    const error: 0 | 1 = Math.random() < errorProb ? 1 : 0;
    cusum = Math.max(0, cusum + (error - targetErrorRate));
    pts.push({
      case_index: i * 50,
      cusum: +cusum.toFixed(4),
      error,
    });
  }
  // If breached, ensure the last few points are above a reasonable control limit
  if (breached) {
    const ramp = 3.5;
    for (let i = 14; i < 20; i++) {
      pts[i].cusum = +(ramp + (i - 14) * 0.4 + Math.random() * 0.2).toFixed(4);
      pts[i].error = 1;
    }
  }
  return pts;
}

function cusumEntry(breached: boolean): CusumEntry {
  const targetRate = 0.05;
  const controlH = 4.0;
  const points = cusumPoints(breached, targetRate);
  const cusumVals = points.map((p) => p.cusum);
  const totalErrors = points.filter((p) => p.error === 1).length;
  return {
    target_error_rate: targetRate,
    control_limit_h: controlH,
    max_cusum: +Math.max(...cusumVals).toFixed(4),
    min_cusum: +Math.min(...cusumVals).toFixed(4),
    breach_detected: breached,
    total_errors: totalErrors,
    error_rate: +(totalErrors / 20).toFixed(4),
    points,
  };
}

// ---------------------------------------------------------------------------
// Inter-rater reliability data
// ---------------------------------------------------------------------------
const KAPPA_DATA: Record<string, { fleiss: number; pw: [number, number, number] }> = {
  acl_tear:                    { fleiss: 0.76, pw: [0.81, 0.72, 0.68] },
  pcl_tear:                    { fleiss: 0.68, pw: [0.73, 0.65, 0.60] },
  mcl_sprain:                  { fleiss: 0.62, pw: [0.70, 0.58, 0.54] },
  lcl_injury:                  { fleiss: 0.55, pw: [0.62, 0.50, 0.48] },
  medial_meniscus_tear:        { fleiss: 0.71, pw: [0.78, 0.68, 0.63] },
  lateral_meniscus_tear:       { fleiss: 0.64, pw: [0.72, 0.60, 0.55] },
  patella_alta:                { fleiss: 0.31, pw: [0.38, 0.28, 0.22] },
  hoffa_fat_pad_impingement:   { fleiss: 0.28, pw: [0.35, 0.25, 0.19] },
  hoffa_fat_pad_edema:         { fleiss: 0.34, pw: [0.42, 0.30, 0.26] },
  hoffa_fat_pad_shear_injury:  { fleiss: 0.22, pw: [0.30, 0.20, 0.14] },
  patellar_tendinosis:         { fleiss: 0.42, pw: [0.55, 0.35, 0.30] },
  quadriceps_tendinosis:       { fleiss: 0.38, pw: [0.48, 0.32, 0.28] },
  cartilage_defect:            { fleiss: 0.52, pw: [0.60, 0.48, 0.44] },
  bone_bruise:                 { fleiss: 0.70, pw: [0.76, 0.66, 0.62] },
  stress_fracture:             { fleiss: 0.59, pw: [0.66, 0.54, 0.50] },
  osteochondral_lesion:        { fleiss: 0.45, pw: [0.54, 0.40, 0.36] },
  effusion:                    { fleiss: 0.48, pw: [0.58, 0.42, 0.38] },
  baker_cyst:                  { fleiss: 0.65, pw: [0.72, 0.62, 0.56] },
  synovitis:                   { fleiss: 0.36, pw: [0.46, 0.30, 0.26] },
  tt_tg_distance_abnormal:     { fleiss: 0.09, pw: [0.15, 0.08, 0.04] },
};

function kappaInterpretation(k: number): string {
  if (k >= 0.81) return "almost perfect";
  if (k >= 0.61) return "substantial";
  if (k >= 0.41) return "moderate";
  if (k >= 0.21) return "fair";
  if (k >= 0.01) return "slight";
  return "poor";
}

// ---------------------------------------------------------------------------
// Assemble the full dataset
// ---------------------------------------------------------------------------

// Use a seeded-style deterministic approach: override Math.random with a
// simple LCG seeded at 42 so the generated values are stable across reloads.
let _seed = 42;
function seededRandom(): number {
  _seed = (_seed * 16807 + 0) % 2147483647;
  return (_seed - 1) / 2147483646;
}
// Monkey-patch Math.random for data generation, then restore
const _origRandom = Math.random;
Math.random = seededRandom;

const baselineFindings: FindingAnalysis[] = FINDINGS_LIST.map((f) => baselineFinding(f));
const undercallerFindings: FindingAnalysis[] = FINDINGS_LIST.map((f) => undercallerFinding(f));
const overcallerFindings: FindingAnalysis[] = FINDINGS_LIST.map((f) => overcallerFinding(f));

// Restore Math.random
Math.random = _origRandom;

// Build inter-rater reliability
const interRaterReliability: Record<string, InterRaterEntry> = {};
for (const finding of FINDINGS_LIST) {
  const kd = KAPPA_DATA[finding];
  interRaterReliability[finding] = {
    fleiss_kappa: {
      kappa: kd.fleiss,
      interpretation: kappaInterpretation(kd.fleiss),
    },
    pairwise_kappa: {
      RAD_BASELINE_vs_RAD_UNDERCALLER: kd.pw[0],
      RAD_BASELINE_vs_RAD_OVERCALLER: kd.pw[1],
      RAD_UNDERCALLER_vs_RAD_OVERCALLER: kd.pw[2],
    },
  };
}

// Build CUSUM monitoring
// Reset seed for CUSUM
_seed = 42;
Math.random = seededRandom;

const cusumMonitoring: Record<string, Record<string, CusumEntry>> = {
  RAD_BASELINE: {
    acl_tear: cusumEntry(false),
    medial_meniscus_tear: cusumEntry(false),
    effusion: cusumEntry(false),
  },
  RAD_UNDERCALLER: {
    patella_alta: cusumEntry(true),
    hoffa_fat_pad_impingement: cusumEntry(true),
    tt_tg_distance_abnormal: cusumEntry(true),
    acl_tear: cusumEntry(false),
    medial_meniscus_tear: cusumEntry(false),
  },
  RAD_OVERCALLER: {
    patellar_tendinosis: cusumEntry(true),
    quadriceps_tendinosis: cusumEntry(true),
    effusion: cusumEntry(true),
    synovitis: cusumEntry(true),
    acl_tear: cusumEntry(false),
    medial_meniscus_tear: cusumEntry(false),
  },
};

Math.random = _origRandom;

// ---------------------------------------------------------------------------
// Final export
// ---------------------------------------------------------------------------

export const analysisResults: AnalysisResults = {
  metadata: {
    generated_at: "2026-04-05T23:28:50.247351+00:00",
    n_cases: 1000,
    seed: 42,
    significance_threshold: 0.05,
    effect_size_threshold: 0.2,
    findings_analyzed: 20,
    radiologists_analyzed: 3,
    benchmark_source: "RAD_BASELINE observed rates (peer comparison)",
    bayesian_prior: "Beta(1, 1) uniform",
    engine_version: "2.0-enterprise",
  },

  radiologist_analyses: [
    {
      radiologist_id: "RAD_BASELINE",
      radiologist_name: "Dr. Baseline (Control)",
      summary: {
        total_findings_analyzed: 20,
        total_outliers: 0,
        overcall_count: 0,
        undercall_count: 0,
      },
      composite_risk: {
        score: 2.65,
        level: "low",
        components: {
          outlier_severity: 0,
          sensitivity_deficit: 1.15,
          specificity_deficit: 1.50,
        },
      },
      finding_analyses: baselineFindings,
    },
    {
      radiologist_id: "RAD_UNDERCALLER",
      radiologist_name: "Dr. Alpha (Undercaller)",
      summary: {
        total_findings_analyzed: 20,
        total_outliers: 0,
        overcall_count: 0,
        undercall_count: 0,
      },
      composite_risk: {
        score: 8.2,
        level: "low",
        components: {
          outlier_severity: 0,
          sensitivity_deficit: 5.8,
          specificity_deficit: 2.4,
        },
      },
      finding_analyses: undercallerFindings,
    },
    {
      radiologist_id: "RAD_OVERCALLER",
      radiologist_name: "Dr. Beta (Overcaller)",
      summary: {
        total_findings_analyzed: 20,
        total_outliers: 4,
        overcall_count: 4,
        undercall_count: 0,
      },
      composite_risk: {
        score: 12.49,
        level: "moderate",
        components: {
          outlier_severity: 6.2,
          sensitivity_deficit: 1.09,
          specificity_deficit: 5.2,
        },
      },
      finding_analyses: overcallerFindings,
    },
  ],

  inter_rater_reliability: interRaterReliability,

  cusum_monitoring: cusumMonitoring,
};
