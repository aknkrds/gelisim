import type { ReactNode } from "react";
import { IconEdit, IconEye, IconFilePdf, IconLink, IconMail, IconPrinter } from "../../../components/Icons";
import type { FilledFormRow } from "../types";

export type RowAction = "edit" | "view" | "send_mail" | "print" | "export_pdf" | "share_link";

type RowActionsProps = {
  row: FilledFormRow;
  onAction: (action: RowAction, row: FilledFormRow) => void;
};

function ActionButton({
  label,
  onClick,
  children
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}

export function RowActions({ row, onAction }: RowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      <ActionButton label="Paylaşım Linki Oluştur" onClick={() => onAction("share_link", row)}>
        <IconLink className="h-5 w-5" />
      </ActionButton>
      <ActionButton label="Düzenle" onClick={() => onAction("edit", row)}>
        <IconEdit className="h-5 w-5" />
      </ActionButton>
      <ActionButton label="Aç / Görüntüle" onClick={() => onAction("view", row)}>
        <IconEye className="h-5 w-5" />
      </ActionButton>
      <ActionButton label="Gönder - Mail Olarak" onClick={() => onAction("send_mail", row)}>
        <IconMail className="h-5 w-5" />
      </ActionButton>
      <ActionButton label="Yazdır" onClick={() => onAction("print", row)}>
        <IconPrinter className="h-5 w-5" />
      </ActionButton>
      <ActionButton label="PDF Olarak Al" onClick={() => onAction("export_pdf", row)}>
        <IconFilePdf className="h-5 w-5" />
      </ActionButton>
    </div>
  );
}
