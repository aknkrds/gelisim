import type { FormTemplate } from "../types";

type FormTemplateTabsProps = {
  templates: FormTemplate[];
  activeTemplateCode: string;
  onSelect: (templateCode: string) => void;
};

export function FormTemplateTabs({ templates, activeTemplateCode, onSelect }: FormTemplateTabsProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-900">Form Seçimi</div>
          <div className="mt-1 text-sm text-slate-500">
            Aşağıdaki şablonlardan birini seçerek geçmiş kayıtları görüntüleyin.
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {templates.map((t) => {
            const isActive = t.templateCode === activeTemplateCode;
            return (
              <button
                key={t.templateCode}
                type="button"
                onClick={() => onSelect(t.templateCode)}
                className={[
                  "group flex h-full w-full flex-col items-start rounded-xl border px-4 py-3 text-left shadow-sm outline-none transition-colors focus:ring-2 focus:ring-indigo-100",
                  isActive
                    ? "border-indigo-200 bg-indigo-50 ring-1 ring-indigo-200"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                ].join(" ")}
              >
                <div className="flex w-full items-center justify-between gap-3">
                  <div className="text-xs font-semibold tracking-wide text-slate-500">{t.templateCode}</div>
                  <div
                    className={[
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      isActive ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                    ].join(" ")}
                  >
                    v{t.version}
                  </div>
                </div>
                <div className="mt-1 text-sm font-semibold leading-snug text-slate-900 break-words">
                  {t.templateName}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Revizyon: {t.revisionDate ? t.revisionDate : "—"}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
