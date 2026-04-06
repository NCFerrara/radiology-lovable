// Anatomy groups - array of [groupName, findings[]] tuples
export const ANATOMY_GROUPS: [string, string[]][] = [
  ["Ligaments", ["acl_tear", "pcl_tear", "mcl_sprain", "lcl_injury"]],
  ["Menisci", ["medial_meniscus_tear", "lateral_meniscus_tear"]],
  ["Patellofemoral", ["patella_alta", "patellar_tendinosis", "quadriceps_tendinosis"]],
  ["Hoffa Fat Pad", ["hoffa_fat_pad_impingement", "hoffa_fat_pad_edema", "hoffa_fat_pad_shear_injury"]],
  ["Bone & Cartilage", ["cartilage_defect", "bone_bruise", "stress_fracture", "osteochondral_lesion"]],
  ["Joint", ["effusion", "baker_cyst", "synovitis", "tt_tg_distance_abnormal"]],
];

// Display names mapping
export const FINDING_DISPLAY_NAMES: Record<string, string> = {
  acl_tear: "ACL Tear",
  pcl_tear: "PCL Tear",
  mcl_sprain: "MCL Sprain",
  lcl_injury: "LCL Injury",
  medial_meniscus_tear: "Medial Meniscus Tear",
  lateral_meniscus_tear: "Lateral Meniscus Tear",
  patella_alta: "Patella Alta",
  hoffa_fat_pad_impingement: "Hoffa Fat Pad Impingement",
  hoffa_fat_pad_edema: "Hoffa Fat Pad Edema",
  hoffa_fat_pad_shear_injury: "Hoffa Fat Pad Shear Injury",
  patellar_tendinosis: "Patellar Tendinosis",
  quadriceps_tendinosis: "Quadriceps Tendinosis",
  cartilage_defect: "Cartilage Defect",
  bone_bruise: "Bone Bruise",
  stress_fracture: "Stress Fracture",
  osteochondral_lesion: "Osteochondral Lesion",
  effusion: "Effusion",
  baker_cyst: "Baker's Cyst",
  synovitis: "Synovitis",
  tt_tg_distance_abnormal: "TT-TG Distance Abnormal",
};

// Color references (hex values for use in SVG/recharts)
export const COLORS = {
  overcall: "#ff6b6b",
  undercall: "#ffd93d",
  clean: "#6bcb77",
  posterior: "#4da8da",
  baseline: "#6b6b80",
  sensitivity: "#ff8c42",
  tp: "#1b4332",
  fn: "#3d2e00",
  fp: "#3d1f1f",
  tn: "#2e2e32",
};

export const THEME_COLORS = {
  text: "#e6edf3",
  textSecondary: "#8b949e",
  textMuted: "#555e6c",
  accent: "#3b6f88",
  accentHover: "#4da8da",
  surface: "#1a1a1e",
  surfaceAlt: "#161618",
  surfaceTertiary: "#2e2e32",
  surfaceElevated: "#222226",
  border: "#3a3a3e",
  borderMuted: "#2a2a2e",
  critical: "#ff4d4d",
  warning: "#ffb84d",
  success: "#4dff88",
  info: "#8be0ff",
  overcall: "#ff6b6b",
  undercall: "#ffd93d",
  cleanTint: "#1b4332",
  overcallTint: "#3d1f1f",
  undercallTint: "#3d2e00",
  chartGrid: "#2e2e32",
  chartAxis: "#8b949e",
};

export const TOOLTIP_STYLE = {
  backgroundColor: "var(--clr-chart-tooltip-bg)",
  borderColor: "var(--clr-chart-tooltip-border)",
  color: "var(--clr-chart-tooltip-text)",
};

// Recommendations
export const OVERCALL_RECOMMENDATIONS: Record<string, string> = {
  patellar_tendinosis: "Consider raising your threshold for calling patellar tendinosis. Review cases where signal changes were subtle and compare against established grading criteria.",
  quadriceps_tendinosis: "Review your criteria for quadriceps tendinosis. Ensure signal changes meet minimum thresholds before reporting.",
  effusion: "Calibrate your effusion calls against the institutional standard. Small physiological fluid collections may not warrant reporting.",
  synovitis: "Review the distinction between normal synovial enhancement and pathological synovitis. Consider quantitative thresholds.",
  acl_tear: "Review partial vs. complete tear criteria. Consider whether mucoid degeneration is being over-reported.",
  pcl_tear: "Ensure PCL signal changes represent true pathology rather than magic angle artifact.",
  mcl_sprain: "Review grading criteria for MCL injuries. Grade 1 sprains may be over-reported.",
  cartilage_defect: "Calibrate cartilage defect calls against MR arthrography standards.",
};

export const UNDERCALL_RECOMMENDATIONS: Record<string, string> = {
  patella_alta: "Review lateral radiograph criteria for patella alta. Insall-Salvati ratio > 1.2 should be flagged.",
  hoffa_fat_pad_impingement: "Look for edema in Hoffa's fat pad adjacent to the inferior patellar pole.",
  tt_tg_distance_abnormal: "Measure TT-TG distance on axial images. Values > 20mm are abnormal.",
  hoffa_fat_pad_edema: "Review sagittal sequences carefully for fat pad signal changes.",
  stress_fracture: "Consider stress fractures in the differential for persistent bone marrow edema patterns.",
  bone_bruise: "Ensure all areas of trabecular edema are reported, even when subtle.",
  medial_meniscus_tear: "Review posterior horn carefully for small radial or horizontal tears.",
  lateral_meniscus_tear: "Pay attention to the posterior root attachment for subtle tears.",
};

export const METHODOLOGY_SECTIONS = [
  {
    title: "Statistical Framework",
    text: "This analysis uses a two-pronged approach: rate-based statistical testing (z-test with Bonferroni correction) to detect systematic over/under-calling, and case-level confusion matrix analysis to assess diagnostic accuracy.",
  },
  {
    title: "Bayesian Posterior Estimation",
    text: "Beta-binomial conjugate posteriors with uniform Beta(1,1) priors. Credible intervals are computed via the equal-tailed method at the 95% level.",
  },
  {
    title: "Effect Size Classification",
    text: "Cohen's h is used for effect sizes: trivial (<0.2), small (0.2-0.5), medium (0.5-0.8), large (>0.8). Only findings with at least small effect sizes are flagged as actionable.",
  },
  {
    title: "CUSUM Monitoring",
    text: "Cumulative sum (CUSUM) charts track sequential error rates against a target. Control limits are set using average run length (ARL) calculations. A breach indicates sustained deviation requiring review.",
  },
];
