import mongoose, { Schema } from "mongoose";

const simulationResultSchema = new mongoose.Schema(
  {
    session_id: {
      type: Schema.Types.ObjectId,
      ref: "DailySession",
      required: true,
    },
    simulated_lambda: mongoose.Types.Decimal128,
    simulated_mu: mongoose.Types.Decimal128,
    simulated_servers: Number,
    simulation_duration_hours: mongoose.Types.Decimal128,
    theoretical_L: mongoose.Types.Decimal128,
    theoretical_Lq: mongoose.Types.Decimal128,
    theoretical_W: mongoose.Types.Decimal128,
    theoretical_Wq: mongoose.Types.Decimal128,
    theoretical_rho: mongoose.Types.Decimal128,
    simulated_L: mongoose.Types.Decimal128,
    simulated_Lq: mongoose.Types.Decimal128,
    simulated_W: mongoose.Types.Decimal128,
    simulated_Wq: mongoose.Types.Decimal128,
    simulated_customers_served: Number,
    accuracy_percentage: mongoose.Types.Decimal128,
  },
  { timestamps: true },
);

export const SimulationResultModel = mongoose.model(
  "SimulationResult",
  simulationResultSchema,
);
