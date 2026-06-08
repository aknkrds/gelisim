import type { FilledFormRow, FormTemplate } from "./types";

export const formTemplates: FormTemplate[] = [
  { templateCode: "FR.KK.001", templateName: "Ambalaj Girdi Kontrol ve Serbest Bırakma Formu", version: 1, revisionDate: null },
  { templateCode: "FR.KK.002", templateName: "Hammadde Girdi Kontrol Formu", version: 1, revisionDate: null },
  { templateCode: "FR.KK.003", templateName: "Yarı Mamul Girdi Kontrol Formu", version: 1, revisionDate: null },
  { templateCode: "FR.KK.004", templateName: "Bitmiş Ürün Girdi Kontrol Formu", version: 1, revisionDate: null },
  { templateCode: "FR.YS.001", templateName: "Uygunsuzluk Bildirim Formu", version: 1, revisionDate: null },
  { templateCode: "FR.YS.003", templateName: "Düzeltici / Önleyici Faaliyet Formu", version: 1, revisionDate: null }
];

export const filledForms: FilledFormRow[] = [
  {
    id: "1",
    templateCode: "FR.KK.001",
    formNumber: "FR-KK-001-2026-0001",
    createdAtIso: "2026-06-06T08:32:00.000Z",
    filledBy: "Ayşe Yılmaz",
    status: "approved"
  },
  {
    id: "2",
    templateCode: "FR.KK.001",
    formNumber: "FR-KK-001-2026-0002",
    createdAtIso: "2026-06-06T10:15:00.000Z",
    filledBy: "Mehmet Demir",
    status: "pending"
  },
  {
    id: "3",
    templateCode: "FR.YS.001",
    formNumber: "FR-YS-001-2026-0001",
    createdAtIso: "2026-06-05T14:05:00.000Z",
    filledBy: "Zeynep Kaya",
    status: "pending"
  },
  {
    id: "4",
    templateCode: "FR.KK.003",
    formNumber: "FR-KK-003-2026-0001",
    createdAtIso: "2026-06-04T09:20:00.000Z",
    filledBy: "Emre Şahin",
    status: "approved"
  },
  {
    id: "5",
    templateCode: "FR.YS.003",
    formNumber: "FR-YS-003-2026-0001",
    createdAtIso: "2026-06-03T16:55:00.000Z",
    filledBy: "Elif Arslan",
    status: "approved"
  }
];
