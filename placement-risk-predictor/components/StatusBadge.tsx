import type { RiskLevel } from "@/lib/eligibility";

const styles: Record<RiskLevel, string> = {
  Eligible: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "At Risk": "border-amber-200 bg-amber-50 text-amber-700",
  "Not Eligible": "border-red-200 bg-red-50 text-red-700"
};

export function StatusBadge({ status }: { status: RiskLevel }) {
  return (
    <span className={`inline-flex min-h-8 items-center rounded-md border px-3 text-sm font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}
