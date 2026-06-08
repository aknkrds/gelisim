import type { RequestHandler } from "express";
import { Router } from "express";
import crypto from "crypto";
import { pool } from "../../db/pool";
import { isFrKk001FormData } from "../../forms/frkk001";
import { requireAuth } from "../../middleware/auth";

export const formsRouter = Router();

function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function normalizeStatus(status: string): "approved" | "pending" {
  return status === "approved" ? "approved" : "pending";
}

function deepMergeJson(base: unknown, patch: unknown): unknown {
  if (Array.isArray(base) || Array.isArray(patch)) return patch;
  if (typeof base !== "object" || base === null) return patch;
  if (typeof patch !== "object" || patch === null) return patch;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    out[k] = deepMergeJson(out[k], v);
  }
  return out;
}

formsRouter.get("/templates", requireAuth, asyncHandler(async (_req, res) => {
  const result = await pool.query<{
    template_code: string;
    template_name: string;
    version: number;
    revision_date: string | null;
  }>(
    "SELECT template_code, template_name, version, revision_date::text AS revision_date FROM form_templates ORDER BY template_code ASC"
  );

  res.status(200).json({
    templates: result.rows.map((r) => ({
      templateCode: r.template_code,
      templateName: r.template_name,
      version: r.version,
      revisionDate: r.revision_date
    }))
  });
}));

formsRouter.get("/filled", requireAuth, asyncHandler(async (req, res) => {
  const templateCode = String(req.query.template_code ?? "").trim();
  if (!templateCode) {
    res.status(400).json({ message: "template_code is required" });
    return;
  }

  const result = await pool.query<{
    id: string;
    template_code: string;
    form_number: string;
    created_at_iso: string;
    filled_by: string;
    status: string;
  }>(
    `
      SELECT
        f.id::text AS id,
        f.template_code,
        f.form_number,
        f.created_at::timestamptz::text AS created_at_iso,
        u.name AS filled_by,
        f.status
      FROM filled_forms f
      JOIN users u ON u.id = f.user_id
      WHERE f.template_code = $1
      ORDER BY f.created_at DESC
      LIMIT 200
    `,
    [templateCode]
  );

  res.status(200).json({
    rows: result.rows.map((r) => ({
      id: r.id,
      templateCode: r.template_code,
      formNumber: r.form_number,
      createdAtIso: r.created_at_iso,
      filledBy: r.filled_by,
      status: normalizeStatus(r.status)
    }))
  });
}));

formsRouter.post("/create", requireAuth, asyncHandler(async (req, res) => {
  const templateCode = String(req.body?.template_code ?? "").trim();
  const formData = req.body?.form_data as unknown;

  if (!templateCode) {
    res.status(400).json({ message: "template_code is required" });
    return;
  }

  if (templateCode !== "FR.KK.001") {
    res.status(400).json({ message: "Unsupported template_code" });
    return;
  }

  if (!isFrKk001FormData(formData)) {
    res.status(400).json({ message: "Invalid form_data for FR.KK.001" });
    return;
  }

  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const result = await pool.query<{
      id: string;
      form_number: string;
      created_at_iso: string;
    }>(
      `
        INSERT INTO filled_forms (template_code, user_id, status, form_data)
        VALUES ($1, $2, $3, $4)
        RETURNING id::text AS id, form_number, created_at::timestamptz::text AS created_at_iso
      `,
      [templateCode, userId, "pending", formData]
    );

    const row = result.rows[0];
    res.status(200).json({
      id: row.id,
      formNumber: row.form_number,
      createdAtIso: row.created_at_iso
    });
  } catch (e) {
    const err = e as { code?: string; message?: string };
    if (err?.code === "22023" || err?.code === "23514") {
      res.status(400).json({ message: err?.message ? String(err.message) : "Invalid form_data" });
      return;
    }
    throw e;
  }
}));

formsRouter.post("/:id/generate-share-link", requireAuth, asyncHandler(async (req, res) => {
  const id = String(req.params.id ?? "").trim();
  if (!id || !/^\d+$/.test(id)) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }

  const current = await pool.query<{ is_locked: boolean }>(
    "SELECT is_locked FROM filled_forms WHERE id = $1 LIMIT 1",
    [id]
  );
  const currentRow = current.rows[0];
  if (!currentRow) {
    res.status(404).json({ message: "Form not found" });
    return;
  }
  if (currentRow.is_locked) {
    res.status(400).json({ message: "Bu form daha önce doldurulmuş veya süresi dolmuş" });
    return;
  }

  const token = crypto.randomUUID();

  const result = await pool.query<{
    share_token: string | null;
    is_locked: boolean;
  }>(
    `
      UPDATE filled_forms
      SET share_token = $2
      WHERE id = $1
      RETURNING share_token, is_locked
    `,
    [id, token]
  );

  const row = result.rows[0];
  if (!row) {
    res.status(404).json({ message: "Form not found" });
    return;
  }

  const path = `/public-form/doldur/${token}`;
  const frontendOrigin =
    req.get("origin") ?? process.env.PUBLIC_APP_ORIGIN ?? "http://localhost:8082";
  res.status(200).json({ token, path, url: frontendOrigin + path });
}));

formsRouter.get("/public/:token", asyncHandler(async (req, res) => {
  const token = String(req.params.token ?? "").trim();
  if (!token) {
    res.status(400).json({ message: "Invalid token" });
    return;
  }

  const result = await pool.query<{
    id: string;
    template_code: string;
    form_number: string;
    is_locked: boolean;
    assigned_to_role: string | null;
    form_data: unknown;
  }>(
    `
      SELECT id::text AS id, template_code, form_number, is_locked, assigned_to_role, form_data
      FROM filled_forms
      WHERE share_token = $1
      LIMIT 1
    `,
    [token]
  );

  const row = result.rows[0];
  if (!row) {
    res.status(404).json({ message: "Form not found" });
    return;
  }

  if (row.is_locked) {
    res.status(400).json({ message: "Bu form daha önce doldurulmuş veya süresi dolmuş" });
    return;
  }

  res.status(200).json({
    id: row.id,
    templateCode: row.template_code,
    formNumber: row.form_number,
    assignedToRole: row.assigned_to_role,
    formData: row.form_data
  });
}));

formsRouter.post("/public/:token/submit", asyncHandler(async (req, res) => {
  const token = String(req.params.token ?? "").trim();
  const patch = req.body?.form_data as unknown;
  if (!token) {
    res.status(400).json({ message: "Invalid token" });
    return;
  }

  const current = await pool.query<{
    id: string;
    template_code: string;
    is_locked: boolean;
    form_data: unknown;
  }>(
    `
      SELECT id::text AS id, template_code, is_locked, form_data
      FROM filled_forms
      WHERE share_token = $1
      LIMIT 1
    `,
    [token]
  );

  const row = current.rows[0];
  if (!row) {
    res.status(404).json({ message: "Form not found" });
    return;
  }

  if (row.is_locked) {
    res.status(400).json({ message: "Bu form daha önce doldurulmuş veya süresi dolmuş" });
    return;
  }

  if (row.template_code !== "FR.KK.001") {
    res.status(400).json({ message: "Unsupported template_code" });
    return;
  }

  const merged = deepMergeJson(row.form_data, patch);
  if (!isFrKk001FormData(merged)) {
    res.status(400).json({ message: "Invalid form_data for FR.KK.001" });
    return;
  }

  await pool.query(
    `
      UPDATE filled_forms
      SET form_data = $2, status = $3, is_locked = TRUE
      WHERE id = $1
    `,
    [row.id, merged, "pending"]
  );

  res.status(200).json({ message: "ok" });
}));
