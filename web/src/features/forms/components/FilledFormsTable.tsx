import type { FilledFormRow } from "../types";
import { RowActions, type RowAction } from "./RowActions";
import { StatusBadge } from "./StatusBadge";

type FilledFormsTableProps = {
  rows: FilledFormRow[];
  onAction: (action: RowAction, row: FilledFormRow) => void;
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("tr-TR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(d);
}

export function FilledFormsTable({ rows, onAction }: FilledFormsTableProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="sticky top-0 bg-white px-5 py-3">Form Numarası</th>
              <th className="sticky top-0 bg-white px-5 py-3">Tarih/Saat</th>
              <th className="sticky top-0 bg-white px-5 py-3">Dolduran Personel</th>
              <th className="sticky top-0 bg-white px-5 py-3">Durum</th>
              <th className="sticky top-0 bg-white px-5 py-3 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                  Seçili form tipinde henüz kayıt bulunamadı.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-900">
                    <button
                      type="button"
                      onClick={() => onAction("view", row)}
                      className="text-left text-indigo-700 hover:text-indigo-800 hover:underline"
                    >
                      {row.formNumber}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                    {formatDateTime(row.createdAtIso)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">{row.filledBy}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <RowActions row={row} onAction={onAction} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
