import express from "express";
import { createTeam, getMyTeams, addMember } from "../controllers/teamController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Every team route requires a valid JWT
router.use(protect);

router.get("/", getMyTeams);
router.post("/", requireRole("admin"), createTeam);
router.post("/:teamId/members", requireRole("admin"), addMember);

export default router;
