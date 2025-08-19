import mongoose from "mongoose";

const dailySessionSchema = new mongoose.Schema(
  {
    session_date: Date,
    start_time: Date,
    end_time: Date,
    active_desks: Number,
    total_tickets: {
      type: Number,
      default: 0,
    },
    total_customers_served: {
      type: Number,
      default: 0,
    },
    avg_waiting_time_seconds: {
      type: mongoose.Types.Decimal128,
      required: true,
    },
    avg_service_time_seconds: {
      type: mongoose.Types.Decimal128,
      required: true,
    },
    lambda_rate: mongoose.Types.Decimal128,
    mu_rate: mongoose.Types.Decimal128,
    rho_utilization: mongoose.Types.Decimal128,
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const DailySessionModel = mongoose.model(
  "DailySession",
  dailySessionSchema,
);
