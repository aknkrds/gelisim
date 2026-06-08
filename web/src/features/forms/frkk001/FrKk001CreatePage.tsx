import type { ReactNode } from "react";
import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { devLogin } from "../../../api/auth";
import { createFrKk001Form } from "../../../api/forms";
import { Toast } from "../../../components/Toast";
import type { FrKk001FormData, QualityDecision } from "./types";

function SectionCard({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4">
        <div className="text-sm font-semibold text-slate-900">{title}</div>
        {subtitle ? <div className="mt-1 text-sm text-slate-500">{subtitle}</div> : null}
      </div>
      {children}
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text"
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <div className="text-xs font-semibold text-slate-700">{label}</div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
      />
    </label>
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
    <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 hover:bg-slate-50">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
      <span className="min-w-0 truncate">{label}</span>
    </label>
  );
}

function DecisionField({
  label,
  value,
  onChange
}: {
  label: string;
  value: QualityDecision;
  onChange: (v: QualityDecision) => void;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm font-semibold text-slate-800">{label}</div>
      <div className="flex items-center gap-2">
        <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <input
            type="radio"
            name={id}
            checked={value === "U"}
            onChange={() => onChange("U")}
            className="h-4 w-4"
          />
          Uygun
        </label>
        <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <input
            type="radio"
            name={id}
            checked={value === "UD"}
            onChange={() => onChange("UD")}
            className="h-4 w-4"
          />
          Uygun Değil
        </label>
      </div>
    </div>
  );
}

function initialData(): FrKk001FormData {
  return {
    general_info: {
      material_code: "",
      material_name: "",
      arrival_date: "",
      control_date: "",
      delivery_note_no: "",
      lot_no: "",
      quantity_received: "",
      quantity_sample: "",
      storage_area: "",
      supplier: ""
    },
    packaging_types: {
      cap: false,
      aluminum_tube: false,
      tin_tube: false,
      valve: false,
      actuator: false,
      box: false,
      bamboo_stick: false,
      vacuum_set: false,
      glass_bottle: false,
      plastic_bottle: false,
      label: false,
      set_carton: false,
      other: ""
    },
    quality_criteria: {
      color: "U",
      printing: "U",
      barcode_lot: "U",
      surface: "U",
      cleaning: "U",
      durability: "U",
      certificate: "U",
      labeling: "U",
      dimensions: "U"
    },
    extra_controls: {
      cap_valve_actuator: {
        thread_structure: "U",
        open_close: "U",
        spray_performance: "U",
        gasket_structure: "U",
        sealing: "U"
      },
      label: {
        print_shift: "U",
        color_match: "U",
        cutting: "U",
        adhesive_performance: "U",
        revision_correct: "U"
      }
    }
  };
}

export function FrKk001CreatePage() {
  const navigate = useNavigate();
  const [data, setData] = useState<FrKk001FormData>(() => initialData());
  const [toast, setToast] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const setGeneral = (key: keyof FrKk001FormData["general_info"], value: string) => {
    setData((prev) => ({ ...prev, general_info: { ...prev.general_info, [key]: value } }));
  };

  const setPackaging = (key: keyof FrKk001FormData["packaging_types"], value: boolean | string) => {
    setData((prev) => ({ ...prev, packaging_types: { ...prev.packaging_types, [key]: value } as FrKk001FormData["packaging_types"] }));
  };

  const setQuality = (key: keyof FrKk001FormData["quality_criteria"], value: QualityDecision) => {
    setData((prev) => ({ ...prev, quality_criteria: { ...prev.quality_criteria, [key]: value } }));
  };

  const setExtraCva = (key: keyof FrKk001FormData["extra_controls"]["cap_valve_actuator"], value: QualityDecision) => {
    setData((prev) => ({
      ...prev,
      extra_controls: {
        ...prev.extra_controls,
        cap_valve_actuator: { ...prev.extra_controls.cap_valve_actuator, [key]: value }
      }
    }));
  };

  const setExtraLabel = (key: keyof FrKk001FormData["extra_controls"]["label"], value: QualityDecision) => {
    setData((prev) => ({
      ...prev,
      extra_controls: {
        ...prev.extra_controls,
        label: { ...prev.extra_controls.label, [key]: value }
      }
    }));
  };

  const onSubmit = async () => {
    setSubmitting(true);
    try {
      const created = await createFrKk001Form(data);
      setToast(`Form kaydedildi: ${created.formNumber}`);
      window.setTimeout(() => navigate("/forms"), 400);
    } catch (e) {
      const err = e as { status?: number; message?: string };
      if (err?.status === 401) {
        setToast("Yetkisiz. Lütfen giriş yapın (Dev giriş ile token oluşturabilirsiniz).");
      } else {
        setToast(err?.message ? String(err.message) : "Form kaydedilemedi");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs font-semibold tracking-wide text-slate-500">FR.KK.001</div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Ambalaj Girdi Kontrol ve Serbest Bırakma Formu</h1>
          <p className="mt-1 text-sm text-slate-500">Kayıt oluştur, kalite kriterlerini doldur ve gönder.</p>
        </div>

        <div className="flex items-center gap-2">
          {!window.localStorage.getItem("token") ? (
            <button
              type="button"
              onClick={async () => {
                setAuthBusy(true);
                try {
                  const res = await devLogin();
                  window.localStorage.setItem("token", res.token);
                  setToast("Dev giriş yapıldı");
                } catch {
                  setToast("Dev giriş yapılamadı (backend/DB kontrol edin)");
                } finally {
                  setAuthBusy(false);
                }
              }}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              disabled={submitting || authBusy}
            >
              Dev Giriş
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => navigate("/forms")}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            disabled={submitting}
          >
            İptal
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            disabled={submitting}
          >
            Formu Kaydet ve Gönder
          </button>
        </div>
      </div>

      <SectionCard title="Genel Bilgiler" subtitle="Malzeme ve sevkiyat bilgilerini girin.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField label="Malzeme Kodu" value={data.general_info.material_code} onChange={(v) => setGeneral("material_code", v)} />
          <TextField label="Malzeme Adı" value={data.general_info.material_name} onChange={(v) => setGeneral("material_name", v)} />
          <TextField label="Geliş Tarihi" type="date" value={data.general_info.arrival_date} onChange={(v) => setGeneral("arrival_date", v)} />
          <TextField label="Kontrol Tarihi" type="date" value={data.general_info.control_date} onChange={(v) => setGeneral("control_date", v)} />
          <TextField label="İrsaliye No" value={data.general_info.delivery_note_no} onChange={(v) => setGeneral("delivery_note_no", v)} />
          <TextField label="Lot No" value={data.general_info.lot_no} onChange={(v) => setGeneral("lot_no", v)} />
          <TextField label="Gelen Miktar" value={data.general_info.quantity_received} onChange={(v) => setGeneral("quantity_received", v)} />
          <TextField label="Numune Miktar" value={data.general_info.quantity_sample} onChange={(v) => setGeneral("quantity_sample", v)} />
          <TextField label="Depolama Alanı" value={data.general_info.storage_area} onChange={(v) => setGeneral("storage_area", v)} />
          <TextField label="Tedarikçi" value={data.general_info.supplier} onChange={(v) => setGeneral("supplier", v)} />
        </div>
      </SectionCard>

      <SectionCard title="Ambalaj Girdi Tipi" subtitle="Birden fazla seçenek işaretleyebilirsiniz.">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="mt-4 max-w-md">
          <TextField label="Diğer" value={data.packaging_types.other} onChange={(v) => setPackaging("other", v)} />
        </div>
      </SectionCard>

      <SectionCard title="Kalite Kontrol Kriterleri" subtitle="U: Uygun, UD: Uygun Değil">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <DecisionField label="Renk" value={data.quality_criteria.color} onChange={(v) => setQuality("color", v)} />
          <DecisionField label="Baskı" value={data.quality_criteria.printing} onChange={(v) => setQuality("printing", v)} />
          <DecisionField label="Barkod / Lot" value={data.quality_criteria.barcode_lot} onChange={(v) => setQuality("barcode_lot", v)} />
          <DecisionField label="Yüzey" value={data.quality_criteria.surface} onChange={(v) => setQuality("surface", v)} />
          <DecisionField label="Temizlik" value={data.quality_criteria.cleaning} onChange={(v) => setQuality("cleaning", v)} />
          <DecisionField label="Dayanım" value={data.quality_criteria.durability} onChange={(v) => setQuality("durability", v)} />
          <DecisionField label="Sertifika" value={data.quality_criteria.certificate} onChange={(v) => setQuality("certificate", v)} />
          <DecisionField label="Etiketleme" value={data.quality_criteria.labeling} onChange={(v) => setQuality("labeling", v)} />
          <DecisionField label="Ölçüler" value={data.quality_criteria.dimensions} onChange={(v) => setQuality("dimensions", v)} />
        </div>
      </SectionCard>

      <SectionCard title="Ambalaj Tipine Göre Ek Kontroller" subtitle="Kapak/Valf/Aktüatör ve Etiket için ek kontroller">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <div className="text-sm font-semibold text-slate-900">Kapak / Valf / Aktüatör</div>
            <div className="mt-3 space-y-3">
              <DecisionField label="Diş Yapısı" value={data.extra_controls.cap_valve_actuator.thread_structure} onChange={(v) => setExtraCva("thread_structure", v)} />
              <DecisionField label="Aç-Kapa" value={data.extra_controls.cap_valve_actuator.open_close} onChange={(v) => setExtraCva("open_close", v)} />
              <DecisionField label="Sprey Performansı" value={data.extra_controls.cap_valve_actuator.spray_performance} onChange={(v) => setExtraCva("spray_performance", v)} />
              <DecisionField label="Conta Yapısı" value={data.extra_controls.cap_valve_actuator.gasket_structure} onChange={(v) => setExtraCva("gasket_structure", v)} />
              <DecisionField label="Sızdırmazlık" value={data.extra_controls.cap_valve_actuator.sealing} onChange={(v) => setExtraCva("sealing", v)} />
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-900">Etiket</div>
            <div className="mt-3 space-y-3">
              <DecisionField label="Baskı Kayması" value={data.extra_controls.label.print_shift} onChange={(v) => setExtraLabel("print_shift", v)} />
              <DecisionField label="Renk Uyumu" value={data.extra_controls.label.color_match} onChange={(v) => setExtraLabel("color_match", v)} />
              <DecisionField label="Kesim" value={data.extra_controls.label.cutting} onChange={(v) => setExtraLabel("cutting", v)} />
              <DecisionField label="Yapışkan Performansı" value={data.extra_controls.label.adhesive_performance} onChange={(v) => setExtraLabel("adhesive_performance", v)} />
              <DecisionField label="Revizyon Doğruluğu" value={data.extra_controls.label.revision_correct} onChange={(v) => setExtraLabel("revision_correct", v)} />
            </div>
          </div>
        </div>
      </SectionCard>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => navigate("/forms")}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          disabled={submitting}
        >
          İptal
        </button>
        <button
          type="button"
          onClick={onSubmit}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          disabled={submitting}
        >
          Formu Kaydet ve Gönder
        </button>
      </div>

      <Toast message={toast} onClear={() => setToast(null)} />
    </div>
  );
}
