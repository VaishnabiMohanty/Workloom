import express from "express";
import { createTeam, getMyTeams, addMember, leaveTeam, removeMember } from "../controllers/teamController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.get("/", getMyTeams);
router.post("/", createTeam);
router.post("/:teamId/members", addMember);
router.delete("/:teamId/members/me", leaveTeam);
router.delete("/:teamId/members/:userId", removeMember);

export default router;