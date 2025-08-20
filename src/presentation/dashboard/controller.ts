import { Request, Response } from "express";
import { MmcService } from "../services/mmc.service";
import { TicketModel } from "../../data/mongo/models/ticket.model";

export class DashboardController {
  constructor(private readonly mmcService = new MmcService()) {}

  public generateDashboard = async (req: Request, res: Response) => {
    try {
      const mmcAnalysis = await this.mmcService.calculateMMCMetrics();
      const formatedmmcAnalysis = this.mmcService.formatMetricsForDisplay(mmcAnalysis)


      const [waiting, inService, completed] = await Promise.all([
        TicketModel.countDocuments({ status: "waiting" }),
        TicketModel.countDocuments({ status: "in_service" }),
        TicketModel.countDocuments({ status: "completed" }),
      ]);

      res.json({
        success: true,
        data: {
          mmcAnalysis: formatedmmcAnalysis,
          currentState: {
            waiting,
            inService,
            completed,
            total: waiting + inService,
          },
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  };
}
