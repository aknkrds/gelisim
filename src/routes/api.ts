import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { bomRouter } from "./modules/bom";
import { crmRouter } from "./modules/crm";
import { dashboardRouter } from "./modules/dashboard";
import { authRouter } from "./modules/auth";
import { financeRouter } from "./modules/finance";
import { formsRouter } from "./modules/forms";
import { hrRouter } from "./modules/hr";
import { inventoryRouter } from "./modules/inventory";
import { productsRouter } from "./modules/products";
import { productionRouter } from "./modules/production";
import { purchasingRouter } from "./modules/purchasing";
import { settingsRouter } from "./modules/settings";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/dashboard", requireAuth, dashboardRouter);
apiRouter.use("/forms", formsRouter);
apiRouter.use("/crm", requireAuth, crmRouter);
apiRouter.use("/products", requireAuth, productsRouter);
apiRouter.use("/purchasing", requireAuth, purchasingRouter);
apiRouter.use("/inventory", requireAuth, inventoryRouter);
apiRouter.use("/bom", requireAuth, bomRouter);
apiRouter.use("/production", requireAuth, productionRouter);
apiRouter.use("/finance", requireAuth, financeRouter);
apiRouter.use("/hr", requireAuth, hrRouter);
apiRouter.use("/settings", requireAuth, settingsRouter);
