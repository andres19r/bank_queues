import { TicketModel } from "../../data/mongo/models/ticket.model";

export class MmcService {
  public async calculateMMCMetrics() {
    try {
      // Obtener tickets completados del día
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const completedTickets = await TicketModel.find({
        status: "completed",
        createdAt: { $gte: startOfDay },
      }).lean();

      if (completedTickets.length < 2) {
        return {
          error: "Necesitas al menos 2 tickets completados para análisis",
        };
      }

      // Calcular horas observadas
      const firstTicket = completedTickets[0];
      const lastTicket = completedTickets[completedTickets.length - 1];
      const hoursObserved =
        (lastTicket.createdAt.getTime() - firstTicket.createdAt.getTime()) /
        (1000 * 60 * 60);

      // Calcular λ (tasa de llegadas - clientes por hora)
      const lambda = completedTickets.length / hoursObserved;

      // Calcular μ (tasa de servicio - clientes por hora por cajero)
      let totalServiceTime = 0;
      let validTickets = 0;

      for (const ticket of completedTickets) {
        if (ticket.service_time_minutes != null) {
          totalServiceTime += ticket.service_time_minutes;
          validTickets++;
        }
      }

      const avgServiceTimeSeconds =
        validTickets > 0 ? totalServiceTime / validTickets : 0;
      const ADJUSTMENT_FACTOR = 0.1; // Ajustar tiempos para análisis más realista

      const avgServiceTimeAdjusted = avgServiceTimeSeconds * ADJUSTMENT_FACTOR;
      const mu = 60 / avgServiceTimeAdjusted;

      // Número de servidores (cajeros activos)
      const c = await this.getActiveDesksCount(); // Implementar esta función

      // Verificar estabilidad del sistema
      const rho = lambda / (c * mu);

      if (rho >= 1) {
        return {
          lambda,
          mu,
          c,
          rho,
          stable: false,
          message: "⚠️ Sistema INESTABLE - λ >= c*μ",
        };
      }

      // Calcular métricas M/M/c
      const metrics = this.calculateTheoreticalMetrics(lambda, mu, c);

      // Métricas reales observadas
      let totalWaitTime = 0;
      let totalSystemTime = 0;
      let validWaitingTickets = 0;
      let validSystemTickets = 0;

      for (const ticket of completedTickets) {
        if (
          ticket.waiting_time_minutes != null &&
          ticket.waiting_time_minutes >= 0
        ) {
          totalWaitTime += ticket.waiting_time_minutes;
          validWaitingTickets++;
        }
        if (
          ticket.total_time_minutes != null &&
          ticket.total_time_minutes >= 0
        ) {
          totalSystemTime += ticket.total_time_minutes;
          validSystemTickets++;
        }
      }

      const realMetrics = {
        avgWaitingTime:
          validWaitingTickets > 0
            ? Math.round(totalWaitTime / validWaitingTickets)
            : 0,
        avgServiceTime: Math.round(avgServiceTimeSeconds),
        avgSystemTime:
          validSystemTickets > 0
            ? Math.round(totalSystemTime / validSystemTickets)
            : 0,
      };

      return {
        success: true,
        lambda: Math.round(lambda * 100) / 100,
        mu: Math.round(mu * 100) / 100,
        c,
        rho: Math.round(rho * 100) / 100,
        stable: true,
        theoretical: metrics,
        observed: realMetrics,
        samplesAnalyzed: completedTickets.length,
        hoursObserved: Math.round(hoursObserved * 100) / 100,
      };
    } catch (error) {
      console.error("Error en análisis M/M/c:", error);
      return { error: "Error calculando métricas" };
    }
  }

  // Función helper para cálculos teóricos M/M/c
  private calculateTheoreticalMetrics(lambda: number, mu: number, c: number) {
    const rho = lambda / mu;
    const rhoSystem = lambda / (c * mu);

    // P0 (probabilidad sistema vacío) - simplificado
    let P0 = 0;
    for (let n = 0; n < c; n++) {
      P0 += Math.pow(rho, n) / this.factorial(n);
    }
    P0 += (Math.pow(rho, c) / this.factorial(c)) * (1 / (1 - rhoSystem));
    P0 = 1 / P0;

    // L_q (clientes promedio en cola)
    const Lq =
      (Math.pow(rho, c) * rhoSystem * P0) /
      (this.factorial(c) * Math.pow(1 - rhoSystem, 2));

    // L (clientes promedio en sistema)
    const L = Lq + rho;

    // W_q (tiempo promedio en cola)
    const Wq = Lq / lambda;

    // W (tiempo promedio en sistema)
    const W = L / lambda;

    return {
      L: Math.round(L * 100) / 100,
      Lq: Math.round(Lq * 100) / 100,
      W: Math.round(W * 60 * 100) / 100, // En minutos
      Wq: Math.round(Wq * 60 * 100) / 100, // En minutos
      P0: Math.round(P0 * 100) / 100,
    };
  }

  private factorial(n: number): number {
    if (n <= 1) return 1;
    return n * this.factorial(n - 1);
  }

  public async getTodayStats() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [total, completed, waiting, inService] = await Promise.all([
      TicketModel.countDocuments({ createdAt: { $gte: startOfDay } }),
      TicketModel.countDocuments({
        status: "completed",
        createdAt: { $gte: startOfDay },
      }),
      TicketModel.countDocuments({ status: "waiting" }),
      TicketModel.countDocuments({ status: "in_service" }),
    ]);

    return { total, completed, waiting, inService };
  }

  public async getActiveDesksCount() {
    // Contar cajeros que están atendiendo + disponibles
    // Por simplicidad, usar número fijo o contar desk_id únicos
    const activeDesks = await TicketModel.distinct("handleAtDesk");
    return Math.max(activeDesks.length, 1); // Mínimo 1 cajero
  }

  public formatMetricsForDisplay(analysis: any) {
    const round = (num: any, decimals = 1) =>
      Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
    let observed = {};

    if (analysis.observed) {
      observed = {
        avgWaitingTime: `${round(analysis.observed.avgWaitingTime, 1)} minutos`,
        avgServiceTime: `${round(analysis.observed.avgServiceTime, 1)} minutos`,
        avgSystemTime: `${round(analysis.observed.avgSystemTime, 1)} minutos`,
      };
    }

    return {
      // Parámetros principales
      lambda: `${round(analysis.lambda, 1)} clientes/hora`,
      mu: `${round(analysis.mu, 1)} clientes/hora/cajero`,
      c: `${analysis.c} cajero${analysis.c > 1 ? "s" : ""}`,
      rho: `${round(analysis.rho * 100, 1)}% utilización`,
      rhoRaw: analysis.rho,
      stable: analysis.stable ? "✅ Sistema ESTABLE" : "❌ Sistema INESTABLE",
      samplesAnalyzed: analysis.samplesAnalyzed,
      hoursObserved: analysis.hoursObserved,

      // Métricas teóricas (si existen)
      theoretical: analysis.theoretical
        ? {
            L: `${round(analysis.theoretical.L, 2)} clientes promedio en sistema`,
            Lq: `${round(analysis.theoretical.Lq, 2)} clientes promedio en cola`,
            W: `${round(analysis.theoretical.W * 60, 1)} minutos promedio en sistema`,
            Wq: `${round(analysis.theoretical.Wq * 60, 1)} minutos promedio en cola`,
            P0: `${round(analysis.theoretical.P0 * 100, 1)}% probabilidad sistema vacío`,
          }
        : null,

      // Métricas observadas
      observed,
    };
  }
}
