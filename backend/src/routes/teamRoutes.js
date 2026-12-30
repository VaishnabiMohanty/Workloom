import express from "express";
import { createTeam, getMyTeams, addMember } from "../controllers/teamController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Every team route requires a valid JWT
router.use(protect);

router.get("/", getMyTeams);
router.post("/", createTeam);
router.post("/:teamId/members", addMember);

export default router;