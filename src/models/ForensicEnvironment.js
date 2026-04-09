import mongoose from "mongoose";

const forensicEnvironmentSchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true
    },
    name: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["provisioning", "ready", "archived"],
      default: "ready"
    },
    snapshotId: {
      type: String,
      required: true
    },
    snapshotName: {
      type: String,
      required: true
    },
    attachedArtifacts: {
      type: [String],
      default: []
    },
    notes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

export const ForensicEnvironment = mongoose.model(
  "ForensicEnvironment",
  forensicEnvironmentSchema
);
