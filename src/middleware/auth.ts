import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";

export type JwtUserPayload = {
  id: number;
  email: string;
  role: string;
  permissions: string[];
};

function isJwtUserPayload(value: unknown): value is JwtUserPayload {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.email === "string" &&
    typeof v.role === "string" &&
    Array.isArray(v.permissions) &&
    v.permissions.every((p) => typeof p === "string")
  );
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.header("authorization");
  if (!header || !header.toLowerCase().startsWith("bearer ")) {
    res.status(401).setHeader("WWW-Authenticate", "Bearer").json({ message: "Unauthorized" });
    return;
  }

  const token = header.slice("bearer ".length).trim();
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    if (!isJwtUserPayload(decoded)) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).setHeader("WWW-Authenticate", "Bearer").json({ message: "Unauthorized" });
  }
}

