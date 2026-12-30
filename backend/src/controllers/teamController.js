import Team from "../models/Team.js";
import User from "../models/User.js";

// POST /api/teams (any authenticated user: admin or member working independently)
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

    await team.populate("owner", "name email role");
    await team.populate("members", "name email role");
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/teams (returns teams where logged-in user is owner OR member)
export const getMyTeams = async (req, res) => {
  try {
    const query =
      req.user.role === "admin"
        ? { $or: [{ owner: req.user._id }, { members: req.user._id }] }
        : { $or: [{ owner: req.user._id }, { members: req.user._id }] };

    const teams = await Team.find(query)
      .populate("owner", "name email role")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/teams/:teamId/members (admin OR team owner)
export const addMember = async (req, res) => {
  try {
    const { email, userId } = req.body;
    const team = await Team.findById(req.params.teamId);

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    const isOwner = team.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden: only an admin or team owner can add members" });
    }

    const userToAdd = userId
      ? await User.findById(userId)
      : await User.findOne({ email: email?.toLowerCase().trim() });

    if (!userToAdd) {
      return res.status(404).json({ message: "No user found with that email" });
    }

    if (team.members.some((id) => id.toString() === userToAdd._id.toString())) {
      return res.status(400).json({ message: "User is already in this team" });
    }

    team.members.push(userToAdd._id);
    await team.save();
    await team.populate("owner", "name email role");
    await team.populate("members", "name email role");

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};