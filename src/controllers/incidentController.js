import { Incident } from "../models/Incident.js";
import { Log } from "../models/Log.js";
import { ForensicEnvironment } from "../models/ForensicEnvironment.js";
import {
  createSimulatedIncident,
  getSystemState,
  runDfirWorkflow
} from "../services/dfirService.js";

export const simulateAttack = async (_req, res) => {
  try {
    const incident = await createSimulatedIncident();

    res.status(201).json({
      success: true,
      message: "Attack simulation started and DFIR workflow triggered.",
      incident
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to simulate the attack."
    });
  }
};

export const respondToIncident = async (req, res) => {
  try {
    const { incidentId } = req.body;

    let targetIncident = null;

    if (incidentId) {
      targetIncident = await Incident.findById(incidentId);
    } else {
      targetIncident = await Incident.findOne({
        status: { $in: ["detected", "responding", "contained", "investigating"] }
      }).sort({ createdAt: -1 });
    }

    if (!targetIncident) {
      return res.status(404).json({
        success: false,
        message: "No incident available to respond to."
      });
    }

    const updatedIncident = await runDfirWorkflow(targetIncident._id);

    return res.json({
      success: true,
      message: "DFIR response workflow completed.",
      incident: updatedIncident
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to run the DFIR response."
    });
  }
};

export const getStatus = async (_req, res) => {
  try {
    const [state, recentIncident, environmentCount, logCount] = await Promise.all([
      getSystemState(),
      Incident.findOne().sort({ createdAt: -1 }),
      ForensicEnvironment.countDocuments(),
      Log.countDocuments()
    ]);

    res.json({
      success: true,
      status: {
        system: state,
        latestIncident: recentIncident,
        totals: {
          environments: environmentCount,
          logs: logCount
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch platform status."
    });
  }
};

export const getLogs = async (req, res) => {
  try {
    const { type = "all", limit = "100" } = req.query;
    const filter = type === "all" ? {} : { type };

    const logs = await Log.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate("incident", "title severity status");

    res.json({
      success: true,
      logs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch logs."
    });
  }
};

export const getIncidents = async (_req, res) => {
  try {
    const incidents = await Incident.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      incidents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch incidents."
    });
  }
};

export const getForensicEnvironments = async (_req, res) => {
  try {
    const environments = await ForensicEnvironment.find()
      .sort({ createdAt: -1 })
      .populate("incident", "title severity status");

    res.json({
      success: true,
      environments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch forensic environments."
    });
  }
};
