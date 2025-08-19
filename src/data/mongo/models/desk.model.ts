import mongoose from "mongoose";

const deskSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      unique: true,
    },
    is_active: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const DeskModel = mongoose.model("Desk", deskSchema);
