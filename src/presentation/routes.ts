import { Router } from "express";
import { TicketRoutes } from "./tickets/routes";
import { DashboardRoutes } from "./dashboard/routes";

export class AppRoutes {
  static get routes(): Router {
    const router = Router();

    router.use("/api/ticket", TicketRoutes.routes);
    router.use("/api/dashboard", DashboardRoutes.routes);

    return router;
  }
}
