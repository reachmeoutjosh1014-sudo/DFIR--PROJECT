import { SystemState } from "../models/SystemState.js";
import { Log } from "../models/Log.js";
import { Incident } from "../models/Incident.js";
import { ForensicEnvironment } from "../models/ForensicEnvironment.js";

export const seedBaselineData = async () => {
  const existingState = await SystemState.findOne();

  if (!existingState) {
    await SystemState.create({
      name: "Primary Endpoint",
      status: "safe",
      attackState: "safe"
    });
  }

  const logCount = await Log.countDocuments();

  if (logCount === 0) {
    await Log.insertMany([
      {
        type: "system",
        level: "info",
        message: "DFIR automation platform initialized successfully.",
        metadata: {
          component: "bootstrap"
        }
      },
      {
        type: "system",
        level: "info",
        message: "No active incidents detected. Monitoring is running normally.",
        metadata: {
          component: "monitor"
        }
      }
    ]);
  }

  const incidentCount = await Incident.countDocuments();

  if (incidentCount === 0) {
    const closedIncident = await Incident.create({
      title: "Baseline phishing triage sample",
      severity: "medium",
      source: "Sample Data Seeder",
      status: "resolved",
      summary: "Historical sample incident included for demo purposes.",
      workflowTriggered: true,
      respondedAt: new Date(),
      actions: [
        {
          type: "detect",
          label: "Incident detected",
          status: "completed",
          details: "Sample phishing alert created during seed phase.",
          timestamp: new Date(Date.now() - 3600000)
        },
        {
          type: "contain",
          label: "System isolated",
          status: "completed",
          details: "Endpoint isolation simulated successfully.",
          timestamp: new Date(Date.now() - 3300000)
        },
        {
          type: "snapshot",
          label: "Snapshot created",
          status: "completed",
          details: "Memory and disk snapshot references recorded.",
          timestamp: new Date(Date.now() - 3000000)
        }
      ]
    });

    await ForensicEnvironment.create({
      incident: closedIncident._id,
      name: "forensic-lab-sample-01",
      status: "ready",
      snapshotId: "snap-sample-001",
      snapshotName: "phishing-triage-snapshot",
      attachedArtifacts: ["mail-header.eml", "browser-history.json"],
      notes: "Seeded environment for demo visibility."
    });
  }
};
