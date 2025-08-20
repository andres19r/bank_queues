import mongoose, { Schema } from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    ticket_number: {
      type: Number,
      required: [true, "Ticket number is required"],
      unique: true,
    },
    service_start_at: { type: Date },
    service_end_at: { type: Date },
    handleAt: Date,
    handleAtDesk: String,
    // desk_id: {
    //   type: Schema.Types.ObjectId,
    //   ref: "Desk",
    //   default: null
    // },
    status: {
      type: String,
      default: "waiting",
      enum: ["waiting", "in_service", "completed", "cancelled"],
    },
    waiting_time_minutes: Number,
    service_time_minutes: Number,
    total_time_minutes: Number,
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
