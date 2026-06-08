import type { FilledFormStatus } from "../types";

const statusMap: Record<FilledFormStatus, { label: string; className: string }> = {
  approved: { label: "Onaylı", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  pending: { label: "Beklemede", className: "bg-amber-50 text-amber-700 ring-amber-200" }
};

export function StatusBadge({ status }: { status: FilledFormStatus }) {
  const s = statusMap[status];
  return <span className={["inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ring-1", s.className].join(" ")}>{s.label}</span>;
}

