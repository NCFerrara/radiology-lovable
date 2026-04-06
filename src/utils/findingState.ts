export type FindingState = "overcall" | "undercall" | "sensitivity_alert" | "clean";

export function findingStateColor(state: FindingState): string {
  switch (state) {
    case "overcall": return "var(--clr-overcall)";
    case "undercall": return "var(--clr-undercall)";
    case "sensitivity_alert": return "var(--clr-sensitivity)";
    case "clean": return "var(--clr-clean)";
  }
}

export function findingStateTint(state: FindingState): string {
  switch (state) {
    case "overcall": return "var(--clr-overcall-tint)";
    case "undercall": return "var(--clr-undercall-tint)";
    case "sensitivity_alert": return "var(--clr-sensitivity-tint)";
    case "clean": return "var(--clr-clean-tint)";
  }
}

export function findingStateLabel(state: FindingState): string {
  switch (state) {
    case "overcall": return "OVERCALLING";
    case "undercall": return "UNDERCALLING";
    case "sensitivity_alert": return "LOW DETECTION";
    case "clean": return "WITHIN RANGE";
  }
}
