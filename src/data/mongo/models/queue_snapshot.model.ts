import mongoose, { Schema } from "mongoose";

const queueSnapshotSchema = new mongoose.Schema(
  {
    session_id: {
      type: Schema.Types.ObjectId,
      ref: "DailySession",
      required: true,
    },
    snapshot_time: {
      type: Date,
      default: Date.now,
    },
    customers_waiting: Number,
    customers_in_service: Number,
    customers_in_system: Number,
    active_desks: Number,
    available_desks: Number,
    current_avg_waiting_time: mongoose.Types.Decimal128,
    longest_wait_time_seconds: Number,
  },
  { timestamps: true },
);

export const QueueSnapshotModel = mongoose.model(
  "QueueSnapshot",
  queueSnapshotSchema,
);
