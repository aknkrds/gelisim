import type { Request, Response } from "express";
import { Router } from "express";

export function createModuleRouter(moduleKey: string): Router {
  const router = Router();

  router.all("*", (_req: Request, res: Response) => {
    res.status(200).json({ message: "Modül yapım aşamasındadır", module: moduleKey });
  });

  return router;
}
