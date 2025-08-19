import mongoose, { Schema } from "mongoose";

const deskPerformanceSchema = new mongoose.Schema(
  {
    desk_id: {
      type: Schema.Types.ObjectId,
      ref: "Desk",
      required: true,
    },
    session_id: {
      type: Schema.Types.ObjectId,
      ref: "DailySession",
      required: true,
    },
    tickets_served: {
      type: Number,
      default: 0,
    },
    total_service_time_seconds: {
      type: Number,
      default: 0,
    },
    avg_service_time_seconds: mongoose.Types.Decimal128,
    shift_start_time: Date,
    shift_end_time: Date,
    break_time_seconds: { type: Number, default: 0 },
    utilization_rate: mongoose.Types.Decimal128,
    productivity_score: mongoose.Types.Decimal128,
  },
  { timestamps: true },
);

export const DeskPerformanceModel = mongoose.model(
  "DeskPerformance",
  deskPerformanceSchema,
);
