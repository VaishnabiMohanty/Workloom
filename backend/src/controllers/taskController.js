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

// GET /api/tasks?teamId=<id>
export const getTasks = async (req, res) => {
  try {
    const { teamId } = req.query;
    if (!teamId) {
      return res.status(400).json({ message: "teamId query param is required" });
    }

    const access = await checkTeamAccess(teamId, req.user._id);
    if (access.error) {
      return res.status(access.status).json({ message: access.error });
    }

    const tasks = await Task.find({ team: teamId })
      .populate("assignee", "name email")
      .populate("createdBy", "name email")
      .sort({ order: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/tasks
export const createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate, teamId, assignee } = req.body;
    if (!title?.trim() || !teamId) {
      return res.status(400).json({ message: "Title and teamId are required" });
    }

    const access = await checkTeamAccess(teamId, req.user._id);
    if (access.error) {
      return res.status(access.status).json({ message: access.error });
    }

    // Only admins can assign a task to someone else
    let finalAssignee = null;
    if (assignee) {
      const isAssigneeMember = access.team.members.some(
        (id) => id.toString() === assignee.toString()
      );
      if (!isAssigneeMember) {
        return res.status(400).json({ message: "Assignee must be a member of this team" });
      }
      finalAssignee = assignee;
    }

    const taskStatus = ["todo", "in-progress", "done"].includes(status) ? status : "todo";
    const count = await Task.countDocuments({ team: teamId, status: taskStatus });

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || "",
      status: taskStatus,
      order: count,
      dueDate: dueDate || null,
      team: teamId,
      assignee: finalAssignee,
      createdBy: req.user._id,
    });

    await task.populate("assignee", "name email");
    await task.populate("createdBy", "name email");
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

    const access = await checkTeamAccess(task.team, req.user._id);
    if (access.error) {
      return res.status(access.status).json({ message: access.error });
    }

    const { title, description, status, dueDate, assignee, order } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (["todo", "in-progress", "done"].includes(status)) task.status = status;
    if (order !== undefined) task.order = order;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    if (assignee !== undefined) {
      if (!assignee) {
        task.assignee = null;
      } else {
        const isAssigneeMember = access.team.members.some(
          (id) => id.toString() === assignee.toString()
        );
        if (!isAssigneeMember) {
          return res.status(400).json({ message: "Assignee must be a member of this team" });
        }
        task.assignee = assignee;
      }
    }

    await task.save();
    await task.populate("assignee", "name email");
    await task.populate("createdBy", "name email");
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

    const access = await checkTeamAccess(task.team, req.user._id);
    if (access.error) {
      return res.status(access.status).json({ message: access.error });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted", id: task._id });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PATCH /api/tasks/reorder
// Saves new status and order for tasks moved on the Kanban board
export const reorderTasks = async (req, res) => {
  try {
    const { teamId, updates } = req.body; // updates: [{ id, status, order }, ...]
    if (!teamId || !Array.isArray(updates)) {
      return res.status(400).json({ message: "teamId and updates array are required" });
    }

    const access = await checkTeamAccess(teamId, req.user._id);
    if (access.error) {
      return res.status(access.status).json({ message: access.error });
    }

    // Only update tasks that actually belong to this team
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
