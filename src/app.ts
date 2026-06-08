import type { NextFunction, Request, Response } from "express";
import express from "express";
import { apiRouter } from "./routes/api";

function getErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== "object") return undefined;
  const v = err as Record<string, unknown>;
  return typeof v.code === "string" ? v.code : undefined;
}

export function createApp() {
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  app.use("/api", apiRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ message: "Not Found" });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const code = getErrorCode(err);
    const message = err instanceof Error ? err.message : "Internal Server Error";

    if (
      code === "ECONNREFUSED" ||
      code === "ENOTFOUND" ||
      code === "EHOSTUNREACH" ||
      code === "ETIMEDOUT" ||
      code === "57P01" ||
      code === "57P02" ||
      code === "57P03"
    ) {
      res.status(503).json({ message: "Database unavailable" });
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      res.status(500).json({ message });
      return;
    }

    res.status(500).json({ message: "Internal Server Error" });
  });

  return app;
}
