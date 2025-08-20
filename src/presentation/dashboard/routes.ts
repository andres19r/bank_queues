import { Router } from "express";
import { DashboardController } from "./controller";

export class DashboardRoutes {
  static get routes() {
    const router = Router();
    const dashboardController = new DashboardController();

    router.get("/", dashboardController.generateDashboard);

    return router;
  }
}
