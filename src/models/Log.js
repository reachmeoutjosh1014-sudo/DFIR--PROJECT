import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["incident", "response", "system"],
      required: true
    },
    level: {
      type: String,
      enum: ["info", "warning", "critical"],
      default: "info"
    },
    message: {
      type: String,
      required: true
    },
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      default: null
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

export const Log = mongoose.model("Log", logSchema);
