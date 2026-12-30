import Team from "../models/Team.js";
import User from "../models/User.js";

// POST /api/teams (admin only)
export const createTeam = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: "Team name is required" });
    }

    const team = await Team.create({
      name: name.trim(),
      owner: req.user._id,
      members: [req.user._id], // Creator is automatically a member
    });

    await team.populate("members", "name email role");
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/teams (returns only teams the logged-in user belongs to)
export const getMyTeams = async (req, res) => {
  try {
    const teams = await Team.find({ members: req.user._id })
      .populate("owner", "name email")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/teams/:teamId/members (admin & team owner only)
export const addMember = async (req, res) => {
  try {
    const { email } = req.body;
    const team = await Team.findById(req.params.teamId);

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Server-side check: only the team owner (admin) can add members
    if (team.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: only the team owner can add members" });
    }

    const userToAdd = await User.findOne({ email: email?.toLowerCase().trim() });
    if (!userToAdd) {
      return res.status(404).json({ message: "No user found with that email" });
    }

    if (team.members.some((id) => id.toString() === userToAdd._id.toString())) {
      return res.status(400).json({ message: "User is already in this team" });
    }

    team.members.push(userToAdd._id);
    await team.save();
    await team.populate("members", "name email role");

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
