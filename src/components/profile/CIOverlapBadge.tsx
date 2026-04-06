import { cisOverlap } from "@/utils/beta";

interface Props {
  radCi?: [number, number];
  baseCi?: [number, number];
}

export default function CIOverlapBadge({ radCi, baseCi }: Props) {
  if (cisOverlap(radCi, baseCi)) return null;

  return (
    <span
      className="inline-flex items-center rounded bg-[var(--clr-undercall-tint)] px-1.5 py-0.5 text-xs font-bold text-undercall"
      title="95% credible intervals do not overlap"
    >
      &#x26A0; No CI overlap
    </span>
  );
}
