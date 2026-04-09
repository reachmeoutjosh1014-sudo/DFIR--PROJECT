import { Incident } from "../models/Incident.js";
import { Log } from "../models/Log.js";
import { SystemState } from "../models/SystemState.js";
import { ForensicEnvironment } from "../models/ForensicEnvironment.js";

const delay = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const actionLabelMap = {
  isolate: "System isolated",
  snapshot: "Snapshot created",
  collect_logs: "Evidence logs collected",
  forensic_lab: "Forensic environment created"
};
const activeWorkflowIds = new Set();

export const writeLog = async ({
  type,
  level = "info",
  message,
  incidentId = null,
  metadata = {}
}) => {
  return Log.create({
    type,
    level,
    message,
    incident: incidentId,
    metadata
  });
};

const appendIncidentAction = async (incidentId, action) => {
  await Incident.findByIdAndUpdate(incidentId, {
    $push: {
      actions: action
    }
  });
};

const updateActionStatus = async (incidentId, label, status, details) => {
  const incident = await Incident.findById(incidentId);

  if (!incident) {
    return;
  }

  const nextActions = incident.actions.map((action) =>
    action.label === label
      ? {
          ...action.toObject(),
          status,
          details,
          timestamp: new Date()
        }
      : action.toObject()
  );

  incident.actions = nextActions;
  await incident.save();
};

export const getSystemState = async () => {
  let state = await SystemState.findOne().populate("currentIncident");

  if (!state) {
    state = await SystemState.create({});
  }

  return state;
};

const buildSnapshot = (incident) => {
  const shortId = incident._id.toString().slice(-6);

  return {
    snapshotId: `snap-${shortId}-${Date.now()}`,
    snapshotName: `snapshot-${incident.severity}-${shortId}`,
    artifacts: ["memory-dump.mem", "disk-image.e01", "network-capture.pcap"]
  };
};

const executeIsolateStep = async (incidentId) => {
  const systemState = await getSystemState();

  systemState.status = "isolated";
  systemState.attackState = "under_attack";
  systemState.lastActionAt = new Date();
  await systemState.save();

  await writeLog({
    type: "response",
    level: "warning",
    message: "Automated response isolated the endpoint from the production network.",
    incidentId,
    metadata: {
      action: "isolate"
    }
  });
};

const executeSnapshotStep = async (incident) => {
  const snapshot = buildSnapshot(incident);

  await writeLog({
    type: "response",
    level: "info",
    message: `Snapshot ${snapshot.snapshotName} created for forensic preservation.`,
    incidentId: incident._id,
    metadata: snapshot
  });

  return snapshot;
};

const executeLogCollectionStep = async (incidentId) => {
  const collectedArtifacts = [
    "windows-event-log.evtx",
    "edr-alert.json",
    "firewall-traffic.log"
  ];

  await writeLog({
    type: "response",
    level: "info",
    message: "System, EDR, and firewall logs were collected into the evidence vault.",
    incidentId,
    metadata: {
      action: "collect_logs",
      collectedArtifacts
    }
  });

  return collectedArtifacts;
};

const executeForensicLabStep = async (incident, snapshot, artifacts) => {
  const shortId = incident._id.toString().slice(-6);

  const lab = await ForensicEnvironment.create({
    incident: incident._id,
    name: `forensic-lab-${shortId}`,
    status: "ready",
    snapshotId: snapshot.snapshotId,
    snapshotName: snapshot.snapshotName,
    attachedArtifacts: artifacts,
    notes: "Auto-generated forensic environment prepared for analyst review."
  });

  await writeLog({
    type: "response",
    level: "info",
    message: `Forensic environment ${lab.name} is ready for investigation.`,
    incidentId: incident._id,
    metadata: {
      action: "forensic_lab",
      environmentId: lab._id,
      environmentName: lab.name
    }
  });

  return lab;
};

const runStep = async (incidentId, type, handler) => {
  const label = actionLabelMap[type];

  await appendIncidentAction(incidentId, {
    type,
    label,
    status: "in_progress",
    details: `Running ${label.toLowerCase()}...`,
    timestamp: new Date()
  });

  try {
    const result = await handler();

    await updateActionStatus(
      incidentId,
      label,
      "completed",
      `${label} completed successfully.`
    );

    return result;
  } catch (error) {
    await updateActionStatus(
      incidentId,
      label,
      "failed",
      error.message || `${label} failed.`
    );

    await writeLog({
      type: "response",
      level: "critical",
      message: `${label} failed during workflow execution.`,
      incidentId,
      metadata: {
        action: type,
        error: error.message
      }
    });

    throw error;
  }
};

export const runDfirWorkflow = async (incidentId) => {
  const workflowKey = incidentId.toString();

  if (activeWorkflowIds.has(workflowKey)) {
    return Incident.findById(incidentId);
  }

  activeWorkflowIds.add(workflowKey);

  try {
    const incident = await Incident.findById(incidentId);

    if (!incident) {
      throw new Error("Incident not found.");
    }

    if (incident.workflowTriggered && incident.status !== "detected") {
      return incident;
    }

    incident.workflowTriggered = true;
    incident.status = "responding";
    incident.respondedAt = new Date();
    await incident.save();

    await writeLog({
      type: "response",
      level: "warning",
      message: "DFIR workflow started for the active incident.",
      incidentId,
      metadata: {
        action: "workflow_start"
      }
    });

    await delay(500);
    await runStep(incidentId, "isolate", async () => executeIsolateStep(incidentId));

    await delay(500);
    const snapshot = await runStep(incidentId, "snapshot", async () =>
      executeSnapshotStep(incident)
    );

    await delay(500);
    const artifacts = await runStep(incidentId, "collect_logs", async () =>
      executeLogCollectionStep(incidentId)
    );

    await delay(500);
    await runStep(incidentId, "forensic_lab", async () =>
      executeForensicLabStep(incident, snapshot, artifacts)
    );

    const state = await getSystemState();
    state.status = "investigating";
    state.attackState = "under_attack";
    state.currentIncident = incidentId;
    state.lastActionAt = new Date();
    await state.save();

    const updatedIncident = await Incident.findByIdAndUpdate(
      incidentId,
      {
        status: "contained"
      },
      { new: true }
    );

    await writeLog({
      type: "system",
      level: "info",
      message: "Incident containment complete. System is ready for forensic review.",
      incidentId,
      metadata: {
        action: "workflow_complete"
      }
    });

    return updatedIncident;
  } finally {
    activeWorkflowIds.delete(workflowKey);
  }
};

export const createSimulatedIncident = async () => {
  const incident = await Incident.create({
    title: "Simulated ransomware intrusion detected",
    severity: "critical",
    source: "Simulate Attack Button",
    status: "detected",
    summary: "A simulated attack triggered the DFIR workflow for automated containment.",
    attackVector: "Suspicious PowerShell execution with outbound beaconing",
    actions: [
      {
        type: "detect",
        label: "Incident detected",
        status: "completed",
        details: "Attack simulation generated a high-severity alert.",
        timestamp: new Date()
      }
    ]
  });

  const state = await getSystemState();
  state.status = "compromised";
  state.attackState = "under_attack";
  state.currentIncident = incident._id;
  state.lastActionAt = new Date();
  await state.save();

  await writeLog({
    type: "incident",
    level: "critical",
    message: "Simulated attack detected. Automated DFIR workflow queued.",
    incidentId: incident._id,
    metadata: {
      severity: incident.severity,
      source: incident.source
    }
  });

  runDfirWorkflow(incident._id).catch(async (error) => {
    await Incident.findByIdAndUpdate(incident._id, {
      status: "investigating"
    });

    await writeLog({
      type: "system",
      level: "critical",
      message: "DFIR workflow terminated unexpectedly.",
      incidentId: incident._id,
      metadata: {
        error: error.message
      }
    });
  });

  return incident;
};
