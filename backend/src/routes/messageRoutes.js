import express from "express";
import Message from "../models/Message.js";
import Team from "../models/Team.js";
import Notification from "../models/Notification.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Get messages for a team (only if the user is in that team or is admin)
router.get("/:teamId", protect, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const isMember =
      req.user.role === "admin" ||
      team.members.some((m) => m.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ message: "You are not a member of this team." });
    }

    const messages = await Message.find({ team: team._id })
      .populate("sender", "name email role avatar")
      .populate("recipient", "name email avatar")
      .sort({ createdAt: 1 })
      .limit(100);

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send a message to a team (or a specific teammate in that team)
router.post("/:teamId", protect, async (req, res) => {
  try {
    const { text, recipientId } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: "Message text is required." });

    const team = await Team.findById(req.params.teamId);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const isMember =
      req.user.role === "admin" ||
      team.members.some((m) => m.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({ message: "You are not a member of this team." });
    }

    const message = await Message.create({
      team: team._id,
      sender: req.user._id,
      recipient: recipientId || null,
      text: text.trim(),
      readBy: [req.user._id],
    });

    // Notify teammates in Inbox
    const targetIds = recipientId
      ? [recipientId]
      : team.members.filter((m) => m.toString() !== req.user._id.toString());

    await Promise.all(
      targetIds.map((rid) =>
        Notification.create({
          recipient: rid,
          actor: req.user._id,
          type: "comment",
          message: `${req.user.name} in ${team.name}: ${text.trim().slice(0, 80)}`,
          entityType: "team",
          entityId: team._id,
        }).catch(() => null)
      )
    );

    const populated = await Message.findById(message._id)
      .populate("sender", "name email role avatar")
      .populate("recipient", "name email avatar");

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;