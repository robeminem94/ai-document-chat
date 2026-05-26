import type { ConfidenceLevel } from "@/lib/types";

const badgeStyles: Record<ConfidenceLevel, string> = {
  High: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Medium: "border-amber-200 bg-amber-50 text-amber-700",
  Low: "border-rose-200 bg-rose-50 text-rose-700",
};

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceLevel }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyles[confidence]}`}>
      {confidence} confidence
    </span>
  );
}
