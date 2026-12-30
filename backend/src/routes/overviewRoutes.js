import express from "express";
import Task from "../models/Task.js";
import Team from "../models/Team.js";
import Project from "../models/Project.js";
import ActivityLog from "../models/ActivityLog.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const now = new Date();
    const isAdmin = req.user.role === "admin";
    const taskQuery = isAdmin ? {} : { assignee: req.user._id };

    const [total, completed, inProgress, overdue, recentTasks, teamsCount, projectsCount, activity] =
      await Promise.all([
        Task.countDocuments(taskQuery).catch(() => 0),
        Task.countDocuments({ ...taskQuery, status: { $in: ["done", "completed"] } }).catch(() => 0),
        Task.countDocuments({ ...taskQuery, status: { $in: ["in-progress", "in_progress"] } }).catch(() => 0),
        Task.countDocuments({
          ...taskQuery,
          dueDate: { $lt: now },
          status: { $nin: ["done", "completed"] },
        }).catch(() => 0),
        Task.find(taskQuery).sort({ createdAt: -1 }).limit(8).catch(() => []),
        Team.countDocuments(isAdmin ? {} : { members: req.user._id }).catch(() => 0),
        Project.countDocuments().catch(() => 0),
        ActivityLog.find().populate("actor", "name").sort({ createdAt: -1 }).limit(10).catch(() => []),
      ]);

    res.json({
      stats: { total, completed, inProgress, overdue, teamsCount, projectsCount },
      recentTasks,
      activity,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;