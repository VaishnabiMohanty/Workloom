import express from "express";
import SupportTicket from "../models/SupportTicket.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Submit a new support ticket (any logged-in user)
router.post("/", protect, async (req, res) => {
  try {
    const { subject, message } = req.body;
    if (!subject?.trim() || !message?.trim()) {
      return res.status(400).json({ message: "Subject and message are required." });
    }

    const ticket = await SupportTicket.create({
      user: req.user._id,
      subject: subject.trim(),
      message: message.trim(),
    });

    const populated = await SupportTicket.findById(ticket._id).populate("user", "name email role avatar");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get tickets (Admins see ALL tickets; Members see only their own)
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };
    const tickets = await SupportTicket.find(filter)
      .populate("user", "name email role avatar")
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark a ticket resolved/open (Admin only)
router.patch("/:id/status", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can update ticket status." });
    }
    const { status } = req.body;
    if (!["open", "resolved"].includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("user", "name email role avatar");

    if (!ticket) return res.status(404).json({ message: "Ticket not found." });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;