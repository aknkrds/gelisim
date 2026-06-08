import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchFilledForms } from "../../api/forms";
import { Toast } from "../../components/Toast";
import type { FilledFormRow } from "./types";

function LabelValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-[11px] font-semibold tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{value || "—"}</div>
    </div>
  );
}

export function FilledFormDetailsPage() {
  const { id } = useParams();
  const [toast, setToast] = useState<string | null>(null);
  const [row, setRow] = useState<FilledFormRow | null>(null);

  const templateCode = useMemo(() => row?.templateCode ?? "", [row]);

  useEffect(() => {
    const formId = String(id ?? "").trim();
    if (!formId) {
      setToast("Geçersiz kayıt");
      return;
    }

    const templateCandidates = ["FR.KK.001", "FR.KK.002", "FR.KK.003", "FR.KK.004", "FR.YS.001", "FR.YS.003"];
    let cancelled = false;

    (async () => {
      for (const t of templateCandidates) {
        try {
          const rows = await fetchFilledForms(t);
          const found = rows.find((r) => r.id === formId);
          if (found) {
            if (!cancelled) setRow(found);
            return;
          }
        } catch (e) {
          const err = e as { status?: number; message?: string };
          if (!cancelled) setToast(err?.message ? String(err.message) : "Kayıt yüklenemedi");
          return;
        }
      }
      if (!cancelled) setToast("Kayıt bulunamadı");
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold tracking-wide text-slate-500">Form Detayı</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{row?.formNumber ?? "—"}</div>
          <div className="mt-1 text-sm text-slate-500">{templateCode ? `Şablon: ${templateCode}` : ""}</div>
        </div>
        <Link
          to="/forms"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Listeye Dön
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <LabelValue label="Form Numarası" value={row?.formNumber ?? ""} />
        <LabelValue label="Tarih/Saat" value={row?.createdAtIso ?? ""} />
        <LabelValue label="Dolduran Personel" value={row?.filledBy ?? ""} />
        <LabelValue label="Durum" value={row?.status === "approved" ? "Onaylı" : "Beklemede"} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-sm font-semibold text-slate-900">Not</div>
        <div className="mt-2 text-sm text-slate-600">
          Bu ekran şu an için kayıt özetini gösterir. FR.KK.001 için tam görüntüleme/edit ekranı bir sonraki adımda bağlanacaktır.
        </div>
      </div>

      <Toast message={toast} onClear={() => setToast(null)} />
    </div>
  );
}

