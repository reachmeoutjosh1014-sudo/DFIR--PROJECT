import mongoose from "mongoose";

const actionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true
    },
    label: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "failed"],
      default: "pending"
    },
    details: {
      type: String,
      default: ""
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "high"
    },
    source: {
      type: String,
      default: "Attack Simulation Engine"
    },
    status: {
      type: String,
      enum: ["detected", "responding", "contained", "investigating", "resolved"],
      default: "detected"
    },
    summary: {
      type: String,
      default: ""
    },
    attackVector: {
      type: String,
      default: "Suspicious command and control traffic"
    },
    workflowTriggered: {
      type: Boolean,
      default: false
    },
    respondedAt: {
      type: Date,
      default: null
    },
    actions: {
      type: [actionSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

export const Incident = mongoose.model("Incident", incidentSchema);
