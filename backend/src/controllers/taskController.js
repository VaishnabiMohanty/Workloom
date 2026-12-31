import Task from "../models/Task.js";
import Team from "../models/Team.js";

// Helper: verify the logged-in user belongs to the team
const checkTeamAccess = async (teamId, userId) => {
  const team = await Team.findById(teamId);
  if (!team) return { error: "Team not found", status: 404 };

  const isMember = team.members.some((id) => id.toString() === userId.toString());
  if (!isMember) return { error: "Forbidden: you are not a member of this team", status: 403 };

  return { team };
};

// GET /api/tasks (with ?teamId=<id> for a team board, OR without teamId for personal + assigned tasks)
export const getTasks = async (req, res) => {
  try {
    const { teamId } = req.query;

    if (teamId) {
      const access = await checkTeamAccess(teamId, req.user._id);
      if (access.error) {
        return res.status(access.status).json({ message: access.error });
      }

      const tasks = await Task.find({ team: teamId })
        .populate("assignee", "name email avatar")
        .populate("createdBy", "name email avatar")
        .sort({ order: 1, createdAt: -1 });

      return res.json(tasks);
    }

    // No teamId: return user's independent personal tasks + tasks assigned to or created by them
    const tasks = await Task.find({
      $or: [
        { createdBy: req.user._id },
        { assignee: req.user._id },
      ],
    })
      .populate("assignee", "name email avatar")
      .populate("createdBy", "name email avatar")
      .sort({ order: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/tasks (teamId is optional: omit for an independent personal task)
export const createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate, teamId, team, assignee, priority } = req.body;
    const resolvedTeamId = teamId || team || null;

    if (!title?.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    let finalAssignee = null;

    if (resolvedTeamId) {
      const access = await checkTeamAccess(resolvedTeamId, req.user._id);
      if (access.error) {
        return res.status(access.status).json({ message: access.error });
      }

      if (assignee) {
        const isAssigneeMember = access.team.members.some(
          (id) => id.toString() === assignee.toString()
        );
        if (!isAssigneeMember) {
          return res.status(400).json({ message: "Assignee must be a member of this team" });
        }
        finalAssignee = assignee;
      }
    } else {
      // Independent personal task: assign directly to the creator
      finalAssignee = req.user._id;
    }

    const taskStatus = ["todo", "in-progress", "done"].includes(status) ? status : "todo";
    const countFilter = resolvedTeamId
      ? { team: resolvedTeamId, status: taskStatus }
      : { team: null, createdBy: req.user._id, status: taskStatus };
    const count = await Task.countDocuments(countFilter);

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || "",
      status: taskStatus,
      priority: priority || "medium",
      order: count,
      dueDate: dueDate || null,
      team: resolvedTeamId,
      assignee: finalAssignee,
      createdBy: req.user._id,
    });

    await task.populate("assignee", "name email avatar");
    await task.populate("createdBy", "name email avatar");
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PATCH /api/tasks/:taskId
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    let teamObj = null;
    if (task.team) {
      const access = await checkTeamAccess(task.team, req.user._id);
      if (access.error) {
        return res.status(access.status).json({ message: access.error });
      }
      teamObj = access.team;
    } else if (task.createdBy?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: you can only edit your own personal tasks" });
    }

    const { title, description, status, dueDate, assignee, order } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (["todo", "in-progress", "done"].includes(status)) task.status = status;
    if (order !== undefined) task.order = order;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    if (assignee !== undefined && teamObj) {
      if (!assignee) {
        task.assignee = null;
      } else {
        const isAssigneeMember = teamObj.members.some(
          (id) => id.toString() === assignee.toString()
        );
        if (!isAssigneeMember) {
          return res.status(400).json({ message: "Assignee must be a member of this team" });
        }
        task.assignee = assignee;
      }
    }

    await task.save();
    await task.populate("assignee", "name email avatar");
    await task.populate("createdBy", "name email avatar");
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// DELETE /api/tasks/:taskId
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.team) {
      const access = await checkTeamAccess(task.team, req.user._id);
      if (access.error) {
        return res.status(access.status).json({ message: access.error });
      }
    } else if (task.createdBy?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: you can only delete your own personal tasks" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted", id: task._id });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PATCH /api/tasks/reorder
export const reorderTasks = async (req, res) => {
  try {
    const { teamId, updates } = req.body;
    if (!teamId || !Array.isArray(updates)) {
      return res.status(400).json({ message: "teamId and updates array are required" });
    }

    const access = await checkTeamAccess(teamId, req.user._id);
    if (access.error) {
      return res.status(access.status).json({ message: access.error });
    }

    const ops = updates.map((u) => ({
      updateOne: {
        filter: { _id: u.id, team: teamId },
        update: { $set: { status: u.status, order: u.order } },
      },
    }));

    if (ops.length > 0) {
      await Task.bulkWrite(ops);
    }

    res.json({ message: "Order saved" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};