import type { FilledFormRow, FormTemplate } from "../features/forms/types";
import type { FrKk001FormData } from "../features/forms/frkk001/types";

type ApiError = {
  status: number;
  message: string;
};

function getAuthHeaders(): HeadersInit {
  const token = window.localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function requestJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(input, init);
  } catch {
    const err: ApiError = { status: 0, message: "Backend bağlantısı kurulamadı" };
    throw err;
  }

  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) message = body.message;
    } catch {
    }
    if (res.status === 502) message = "Backend çalışmıyor veya erişilemiyor (Bad Gateway)";
    const err: ApiError = { status: res.status, message };
    throw err;
  }

  return (await res.json()) as T;
}

export async function fetchFormTemplates(): Promise<FormTemplate[]> {
  const data = await requestJson<{ templates: FormTemplate[] }>("/api/forms/templates", {
    headers: { ...getAuthHeaders() }
  });
  return data.templates;
}

export async function fetchFilledForms(templateCode: string): Promise<FilledFormRow[]> {
  const url = `/api/forms/filled?template_code=${encodeURIComponent(templateCode)}`;
  const data = await requestJson<{ rows: FilledFormRow[] }>(url, {
    headers: { ...getAuthHeaders() }
  });
  return data.rows;
}

export async function createFrKk001Form(formData: FrKk001FormData): Promise<{ id: string; formNumber: string }> {
  const data = await requestJson<{ id: string; formNumber: string }>("/api/forms/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders()
    },
    body: JSON.stringify({
      template_code: "FR.KK.001",
      form_data: formData
    })
  });
  return data;
}

export async function generateShareLink(formId: string): Promise<{ token: string; path: string; url: string }> {
  const data = await requestJson<{ token: string; path: string; url: string }>(`/api/forms/${encodeURIComponent(formId)}/generate-share-link`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders()
    }
  });
  return data;
}

export async function fetchPublicForm(token: string): Promise<{
  id: string;
  templateCode: string;
  formNumber: string;
  assignedToRole: string | null;
  formData: FrKk001FormData;
}> {
  const data = await requestJson<{
    id: string;
    templateCode: string;
    formNumber: string;
    assignedToRole: string | null;
    formData: FrKk001FormData;
  }>(`/api/forms/public/${encodeURIComponent(token)}`);
  return data;
}

export async function submitPublicForm(token: string, formData: unknown): Promise<{ message: string }> {
  const data = await requestJson<{ message: string }>(`/api/forms/public/${encodeURIComponent(token)}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ form_data: formData })
  });
  return data;
}
