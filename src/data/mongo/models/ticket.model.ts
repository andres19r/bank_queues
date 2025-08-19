import mongoose, { Schema } from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    ticket_number: {
      type: String,
      required: [true, "Ticket number is required"],
      unique: true,
    },
    is_active: {
      type: Boolean,
      default: false,
    },
    service_start_at: { type: Date },
    service_end_at: { type: Date },
    desk_id: {
      type: Schema.Types.ObjectId,
      ref: "Desk",
      required: true,
    },
    status: {
      type: String,
      default: "waiting",
      enum: ["waiting", "in_service", "completed", "cancelled"],
    },
    waiting_time_seconds: Number,
    service_time_seconds: Number,
    total_time_seconds: Number,
    priority: {
      type: Number,
      default: 1,
    },
    customer_type: {
      type: String,
      default: "regular",
      enum: ["regular", "premium", "elderly"],
    },
    service_type: {
      type: String,
      default: "inquiry",
      enum: ["deposit", "withdrawal", "inquiry", "loan"],
    },
  },
  { timestamps: true },
);

export const TicketModel = mongoose.model("Ticket", ticketSchema);
