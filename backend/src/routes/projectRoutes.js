import express from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "name email role avatar")
      .populate("teams", "name")
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", protect, requireRole("admin", "team_lead"), async (req, res) => {
  try {
    const { name, description, icon, teams, status, priority, startDate, deadline } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Project name is required." });
    const project = await Project.create({
      name: name.trim(),
      description: description || "",
      icon: icon || "folder",
      teams: teams || [],
      owner: req.user._id,
      status: status || "planning",
      priority: priority || "medium",
      startDate,
      deadline,
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email avatar")
      .populate("teams", "name");
    if (!project) return res.status(404).json({ message: "Project not found" });
    const tasks = await Task.find({ project: project._id }).catch(() => []);
    res.json({ project, tasks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/:id", protect, requireRole("admin", "team_lead"), async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Project not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", protect, requireRole("admin"), async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;