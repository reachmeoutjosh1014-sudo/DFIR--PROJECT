import express from "express";
import {
  getForensicEnvironments,
  getIncidents,
  getLogs,
  getStatus,
  respondToIncident,
  simulateAttack
} from "../controllers/incidentController.js";

const router = express.Router();

router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "DFIR backend is healthy."
  });
});

router.post("/simulate-attack", simulateAttack);
router.post("/respond", respondToIncident);
router.get("/status", getStatus);
router.get("/logs", getLogs);
router.get("/incidents", getIncidents);
router.get("/forensics", getForensicEnvironments);

export default router;
