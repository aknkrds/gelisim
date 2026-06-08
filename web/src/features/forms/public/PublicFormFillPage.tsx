import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchPublicForm, submitPublicForm } from "../../../api/forms";
import { Toast } from "../../../components/Toast";
import type { FrKk001FormData, QualityDecision } from "../frkk001/types";

function TextRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-[11px] font-semibold tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{value || "—"}</div>
    </div>
  );
}

function CheckboxField({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5" />
      <span className="min-w-0 truncate">{label}</span>
    </label>
  );
}

function DecisionField({
  label,
  value,
  onChange,
  name
}: {
  label: string;
  value: QualityDecision;
  onChange: (v: QualityDecision) => void;
  name: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-sm font-semibold text-slate-800">{label}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700">
          <input type="radio" name={name} checked={value === "U"} onChange={() => onChange("U")} className="h-5 w-5" />
          Uygun
        </label>
        <label className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700">
          <input type="radio" name={name} checked={value === "UD"} onChange={() => onChange("UD")} className="h-5 w-5" />
          Uygun Değil
        </label>
      </div>
    </div>
  );
}

export function PublicFormFillPage() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [title, setTitle] = useState<string>("");
  const [formNumber, setFormNumber] = useState<string>("");
  const [data, setData] = useState<FrKk001FormData | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t = String(token ?? "").trim();
    if (!t) {
      setToast("Geçersiz link");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetchPublicForm(t)
      .then((res) => {
        if (cancelled) return;
        if (res.templateCode !== "FR.KK.001") {
          setToast("Bu link şu an için desteklenmeyen bir form tipine ait");
          setLoading(false);
          return;
        }
        setTitle("FR.KK.001 Ambalaj Girdi Kontrol ve Serbest Bırakma Formu");
        setFormNumber(res.formNumber);
        setData(res.formData);
        setLoading(false);
      })
      .catch((e) => {
        const err = e as { status?: number; message?: string };
        if (!cancelled) {
          setToast(err?.message ? String(err.message) : "Form yüklenemedi");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const setPackaging = (key: keyof FrKk001FormData["packaging_types"], value: boolean | string) => {
    setData((prev) => {
      if (!prev) return prev;
      return { ...prev, packaging_types: { ...prev.packaging_types, [key]: value } as FrKk001FormData["packaging_types"] };
    });
  };

  const setQuality = (key: keyof FrKk001FormData["quality_criteria"], value: QualityDecision) => {
    setData((prev) => {
      if (!prev) return prev;
      return { ...prev, quality_criteria: { ...prev.quality_criteria, [key]: value } };
    });
  };

  const setExtraCva = (key: keyof FrKk001FormData["extra_controls"]["cap_valve_actuator"], value: QualityDecision) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        extra_controls: {
          ...prev.extra_controls,
          cap_valve_actuator: { ...prev.extra_controls.cap_valve_actuator, [key]: value }
        }
      };
    });
  };

  const setExtraLabel = (key: keyof FrKk001FormData["extra_controls"]["label"], value: QualityDecision) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        extra_controls: {
          ...prev.extra_controls,
          label: { ...prev.extra_controls.label, [key]: value }
        }
      };
    });
  };

  const decisionNameBase = useMemo(() => `public-${token ?? "t"}`, [token]);

  const onSubmit = async () => {
    if (!data) return;
    const t = String(token ?? "").trim();
    if (!t) return;
    setSubmitting(true);
    try {
      await submitPublicForm(t, data);
      setSubmitted(true);
    } catch (e) {
      const err = e as { status?: number; message?: string };
      setToast(err?.message ? String(err.message) : "Form gönderilemedi");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-6">
        <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Form yükleniyor...</div>
          <div className="mt-2 text-sm text-slate-500">Lütfen bekleyin.</div>
        </div>
        <Toast message={toast} onClear={() => setToast(null)} />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-6">
        <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-lg font-bold text-slate-900">Teşekkürler</div>
          <div className="mt-2 text-slate-600">Form başarıyla sisteme aktarıldı, teşekkür ederiz.</div>
        </div>
        <Toast message={toast} onClear={() => setToast(null)} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-6">
        <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Form bulunamadı</div>
          <div className="mt-2 text-sm text-slate-500">Link geçersiz veya süresi dolmuş olabilir.</div>
        </div>
        <Toast message={toast} onClear={() => setToast(null)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto w-full max-w-xl space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wide text-slate-500">{formNumber || "—"}</div>
          <div className="mt-1 text-lg font-bold text-slate-900">{title}</div>
          <div className="mt-1 text-sm text-slate-500">Lütfen aşağıdaki alanları doldurup gönderin.</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Genel Bilgiler</div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextRow label="Malzeme Kodu" value={data.general_info.material_code} />
            <TextRow label="Malzeme Adı" value={data.general_info.material_name} />
            <TextRow label="Geliş Tarihi" value={data.general_info.arrival_date} />
            <TextRow label="Kontrol Tarihi" value={data.general_info.control_date} />
            <TextRow label="İrsaliye No" value={data.general_info.delivery_note_no} />
            <TextRow label="Lot No" value={data.general_info.lot_no} />
            <TextRow label="Gelen Miktar" value={data.general_info.quantity_received} />
            <TextRow label="Numune Miktar" value={data.general_info.quantity_sample} />
            <TextRow label="Depolama Alanı" value={data.general_info.storage_area} />
            <TextRow label="Tedarikçi" value={data.general_info.supplier} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Ambalaj Girdi Tipi</div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <CheckboxField label="Kapak" checked={data.packaging_types.cap} onChange={(v) => setPackaging("cap", v)} />
            <CheckboxField label="Alüminyum Tüp" checked={data.packaging_types.aluminum_tube} onChange={(v) => setPackaging("aluminum_tube", v)} />
            <CheckboxField label="Teneke Tüp" checked={data.packaging_types.tin_tube} onChange={(v) => setPackaging("tin_tube", v)} />
            <CheckboxField label="Valf" checked={data.packaging_types.valve} onChange={(v) => setPackaging("valve", v)} />
            <CheckboxField label="Aktüatör" checked={data.packaging_types.actuator} onChange={(v) => setPackaging("actuator", v)} />
            <CheckboxField label="Kutu" checked={data.packaging_types.box} onChange={(v) => setPackaging("box", v)} />
            <CheckboxField label="Bambu Çubuk" checked={data.packaging_types.bamboo_stick} onChange={(v) => setPackaging("bamboo_stick", v)} />
            <CheckboxField label="Vakum Set" checked={data.packaging_types.vacuum_set} onChange={(v) => setPackaging("vacuum_set", v)} />
            <CheckboxField label="Cam Şişe" checked={data.packaging_types.glass_bottle} onChange={(v) => setPackaging("glass_bottle", v)} />
            <CheckboxField label="Plastik Şişe" checked={data.packaging_types.plastic_bottle} onChange={(v) => setPackaging("plastic_bottle", v)} />
            <CheckboxField label="Etiket" checked={data.packaging_types.label} onChange={(v) => setPackaging("label", v)} />
            <CheckboxField label="Set Kolisi" checked={data.packaging_types.set_carton} onChange={(v) => setPackaging("set_carton", v)} />
          </div>
          <label className="mt-4 block">
            <div className="text-[11px] font-semibold tracking-wide text-slate-500">Diğer</div>
            <input
              value={data.packaging_types.other}
              onChange={(e) => setPackaging("other", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Kalite Kontrol Kriterleri</div>
          <div className="mt-4 space-y-3">
            <DecisionField label="Renk" value={data.quality_criteria.color} onChange={(v) => setQuality("color", v)} name={`${decisionNameBase}-qc-color`} />
            <DecisionField label="Baskı" value={data.quality_criteria.printing} onChange={(v) => setQuality("printing", v)} name={`${decisionNameBase}-qc-printing`} />
            <DecisionField label="Barkod / Lot" value={data.quality_criteria.barcode_lot} onChange={(v) => setQuality("barcode_lot", v)} name={`${decisionNameBase}-qc-barcode_lot`} />
            <DecisionField label="Yüzey" value={data.quality_criteria.surface} onChange={(v) => setQuality("surface", v)} name={`${decisionNameBase}-qc-surface`} />
            <DecisionField label="Temizlik" value={data.quality_criteria.cleaning} onChange={(v) => setQuality("cleaning", v)} name={`${decisionNameBase}-qc-cleaning`} />
            <DecisionField label="Dayanım" value={data.quality_criteria.durability} onChange={(v) => setQuality("durability", v)} name={`${decisionNameBase}-qc-durability`} />
            <DecisionField label="Sertifika" value={data.quality_criteria.certificate} onChange={(v) => setQuality("certificate", v)} name={`${decisionNameBase}-qc-certificate`} />
            <DecisionField label="Etiketleme" value={data.quality_criteria.labeling} onChange={(v) => setQuality("labeling", v)} name={`${decisionNameBase}-qc-labeling`} />
            <DecisionField label="Ölçüler" value={data.quality_criteria.dimensions} onChange={(v) => setQuality("dimensions", v)} name={`${decisionNameBase}-qc-dimensions`} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Ek Kontroller</div>
          <div className="mt-4 space-y-4">
            <div>
              <div className="text-sm font-semibold text-slate-800">Kapak / Valf / Aktüatör</div>
              <div className="mt-3 space-y-3">
                <DecisionField label="Diş Yapısı" value={data.extra_controls.cap_valve_actuator.thread_structure} onChange={(v) => setExtraCva("thread_structure", v)} name={`${decisionNameBase}-cva-thread`} />
                <DecisionField label="Aç-Kapa" value={data.extra_controls.cap_valve_actuator.open_close} onChange={(v) => setExtraCva("open_close", v)} name={`${decisionNameBase}-cva-open`} />
                <DecisionField label="Sprey Performansı" value={data.extra_controls.cap_valve_actuator.spray_performance} onChange={(v) => setExtraCva("spray_performance", v)} name={`${decisionNameBase}-cva-spray`} />
                <DecisionField label="Conta Yapısı" value={data.extra_controls.cap_valve_actuator.gasket_structure} onChange={(v) => setExtraCva("gasket_structure", v)} name={`${decisionNameBase}-cva-gasket`} />
                <DecisionField label="Sızdırmazlık" value={data.extra_controls.cap_valve_actuator.sealing} onChange={(v) => setExtraCva("sealing", v)} name={`${decisionNameBase}-cva-sealing`} />
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold text-slate-800">Etiket</div>
              <div className="mt-3 space-y-3">
                <DecisionField label="Baskı Kayması" value={data.extra_controls.label.print_shift} onChange={(v) => setExtraLabel("print_shift", v)} name={`${decisionNameBase}-lbl-print_shift`} />
                <DecisionField label="Renk Uyumu" value={data.extra_controls.label.color_match} onChange={(v) => setExtraLabel("color_match", v)} name={`${decisionNameBase}-lbl-color_match`} />
                <DecisionField label="Kesim" value={data.extra_controls.label.cutting} onChange={(v) => setExtraLabel("cutting", v)} name={`${decisionNameBase}-lbl-cutting`} />
                <DecisionField label="Yapışkan Performansı" value={data.extra_controls.label.adhesive_performance} onChange={(v) => setExtraLabel("adhesive_performance", v)} name={`${decisionNameBase}-lbl-adhesive`} />
                <DecisionField label="Revizyon Doğruluğu" value={data.extra_controls.label.revision_correct} onChange={(v) => setExtraLabel("revision_correct", v)} name={`${decisionNameBase}-lbl-revision`} />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="sticky bottom-4 w-full rounded-2xl bg-indigo-600 px-5 py-4 text-center text-base font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60"
        >
          Formu Tamamla ve Gönder
        </button>
      </div>

      <Toast message={toast} onClear={() => setToast(null)} />
    </div>
  );
}

