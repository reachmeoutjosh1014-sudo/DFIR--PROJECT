import mongoose from "mongoose";

const systemStateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "Primary Endpoint"
    },
    status: {
      type: String,
      enum: ["safe", "compromised", "isolated", "investigating"],
      default: "safe"
    },
    attackState: {
      type: String,
      enum: ["safe", "under_attack"],
      default: "safe"
    },
    currentIncident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      default: null
    },
    lastActionAt: {
      type: Date,
      default: Date.now
    },
    metadata: {
      host: {
        type: String,
        default: "win-dfir-01"
      },
      region: {
        type: String,
        default: "ap-south-1"
      },
      operatingSystem: {
        type: String,
        default: "Windows Server 2022"
      }
    }
  },
  {
    timestamps: true
  }
);

export const SystemState = mongoose.model("SystemState", systemStateSchema);
