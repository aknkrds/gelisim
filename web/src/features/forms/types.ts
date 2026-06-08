export type FormTemplate = {
  templateCode: string;
  templateName: string;
  version: number;
  revisionDate?: string | null;
};

export type FilledFormStatus = "approved" | "pending";

export type FilledFormRow = {
  id: string;
  templateCode: string;
  formNumber: string;
  createdAtIso: string;
  filledBy: string;
  status: FilledFormStatus;
};

