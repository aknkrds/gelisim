import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateShareLink } from "../../api/forms";
import { Modal } from "../../components/Modal";
import { Toast } from "../../components/Toast";
import { fetchFilledForms, fetchFormTemplates } from "../../api/forms";
import { filledForms as mockFilledForms, formTemplates as mockFormTemplates } from "./mockData";
import { FilledFormsTable } from "./components/FilledFormsTable";
import type { FilledFormRow } from "./types";
import type { RowAction } from "./components/RowActions";
import { FormTemplateTabs } from "./components/FormTemplateTabs";

function actionLabel(action: RowAction): string {
  switch (action) {
    case "edit":
      return "Düzenle";
    case "view":
      return "Aç / Görüntüle";
    case "send_mail":
      return "Gönder - Mail Olarak";
    case "print":
      return "Yazdır";
    case "export_pdf":
      return "PDF Olarak Al";
    case "share_link":
      return "Paylaşım Linki Oluştur";
  }
}

export function FormsPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState(mockFormTemplates);
  const [activeTemplateCode, setActiveTemplateCode] = useState(mockFormTemplates[0]?.templateCode ?? "FR.KK.001");
  const [rows, setRows] = useState<FilledFormRow[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [shareModal, setShareModal] = useState<{ open: boolean; url: string; formNumber: string }>({
    open: false,
    url: "",
    formNumber: ""
  });

  const activeTemplate = useMemo(
    () => templates.find((t) => t.templateCode === activeTemplateCode) ?? templates[0],
    [activeTemplateCode, templates]
  );

  useEffect(() => {
    let cancelled = false;
    fetchFormTemplates()
      .then((data) => {
        if (cancelled) return;
        setTemplates(data);
        if (data.length > 0 && !data.some((t) => t.templateCode === activeTemplateCode)) {
          setActiveTemplateCode(data[0].templateCode);
        }
      })
      .catch((e) => {
        const err = e as { status?: number; message?: string };
        if (!cancelled && err?.status === 401) {
          setToast("Yetkisiz. Lütfen token ekleyin (localStorage: token).");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchFilledForms(activeTemplateCode)
      .then((data) => {
        if (cancelled) return;
        setRows(data);
      })
      .catch((e) => {
        const fallback = mockFilledForms
          .filter((f) => f.templateCode === activeTemplateCode)
          .slice()
          .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
        if (!cancelled) setRows(fallback);
        const err = e as { status?: number; message?: string };
        if (!cancelled && err?.status === 401) {
          setToast("Yetkisiz. Lütfen token ekleyin (localStorage: token).");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeTemplateCode]);

  const handleCreate = useCallback(() => {
    if (activeTemplateCode === "FR.KK.001") {
      navigate("/forms/frkk001/new");
      return;
    }
    setToast(`Bu form için ekran henüz yok: ${activeTemplateCode}`);
  }, [activeTemplateCode, navigate]);

  const handleAction = useCallback((action: RowAction, row: FilledFormRow) => {
    if (action === "view") {
      navigate(`/forms/filled/${row.id}`);
      return;
    }
    if (action === "share_link") {
      generateShareLink(row.id)
        .then((data) => {
          setShareModal({ open: true, url: data.url, formNumber: row.formNumber });
        })
        .catch((e) => {
          const err = e as { status?: number; message?: string };
          if (err?.status === 401) {
            setToast("Yetkisiz. Lütfen token ekleyin (localStorage: token).");
            return;
          }
          setToast(err?.message ? String(err.message) : "Paylaşım linki üretilemedi");
        });
      return;
    }
    const message = `${actionLabel(action)}: ${row.formNumber}`;
    console.log({ action, formNumber: row.formNumber, templateCode: row.templateCode });
    setToast(message);
  }, [navigate]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Takip Formları</h1>
          <p className="mt-1 text-sm text-slate-500">Form şablonu seçin, geçmiş kayıtları yönetin ve yeni kayıt oluşturun.</p>
        </div>
      </div>

      <FormTemplateTabs
        templates={templates}
        activeTemplateCode={activeTemplateCode}
        onSelect={(code) => setActiveTemplateCode(code)}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900">Geçmiş Form Listesi</div>
            <div className="mt-1 text-sm text-slate-500">
              <span className="font-semibold text-slate-700">{activeTemplate?.templateCode}</span>{" "}
              <span className="text-slate-400">•</span>{" "}
              <span className="truncate">{activeTemplate?.templateName}</span>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <span className="text-lg leading-none">+</span>
              <span>Yeni {activeTemplateCode} Oluştur</span>
            </button>
          </div>
        </div>
      </div>

      <FilledFormsTable rows={rows} onAction={handleAction} />

      <Modal
        open={shareModal.open}
        title={`Paylaşım Linki • ${shareModal.formNumber}`}
        onClose={() => setShareModal({ open: false, url: "", formNumber: "" })}
      >
        <div className="space-y-4">
          <div className="text-sm text-slate-600">
            Bu link ile personel şifresiz şekilde formu tamamlayabilir. Form tamamlandıktan sonra link kilitlenir.
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="break-all text-sm font-semibold text-slate-900">{shareModal.url}</div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setShareModal({ open: false, url: "", formNumber: "" })}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Kapat
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard
                  .writeText(shareModal.url)
                  .then(() => setToast("Link kopyalandı"))
                  .catch(() => setToast("Link kopyalanamadı"));
              }}
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Kopyala
            </button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} onClear={() => setToast(null)} />
    </div>
  );
}
