import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Team from "./models/Team.js";
import Project from "./models/Project.js";
import Task from "./models/Task.js";
import Message from "./models/Message.js";

dotenv.config();

const TEAM_MEMBERS = [
  { name: "Demo User", email: "demo@workloom.app", role: "team_lead" },
  { name: "Aarav Patel", email: "aarav.demo@workloom.app", role: "member" },
  { name: "Ananya Roy", email: "ananya.demo@workloom.app", role: "member" },
  { name: "Rohan Das", email: "rohan.demo@workloom.app", role: "member" },
  { name: "Priya Nair", email: "priya.demo@workloom.app", role: "member" },
  { name: "Kabir Sen", email: "kabir.demo@workloom.app", role: "member" },
  { name: "Meera Verma", email: "meera.demo@workloom.app", role: "member" },
  { name: "Siddharth Rao", email: "sid.demo@workloom.app", role: "member" },
  { name: "Ishita Bose", email: "ishita.demo@workloom.app", role: "member" },
  { name: "Vikram Joshi", email: "vikram.demo@workloom.app", role: "member" },
];

async function seedDemo() {
  await connectDB();

  const hashedPassword = await bcrypt.hash("demo1234", 10);
  const users = [];

  for (const m of TEAM_MEMBERS) {
    let u = await User.findOne({ email: m.email });
    if (!u) {
      u = await User.create({
        name: m.name,
        email: m.email,
        password: hashedPassword,
        role: m.role,
      });
    }
    users.push(u);
  }

  const lead = users[0];

  // Create or fetch the 10-member team
  let team = await Team.findOne({ name: "WorkLoom Core Team" });
  if (!team) {
    team = await Team.create({
      name: "WorkLoom Core Team",
      description: "10-member product, design, backend, and QA squad for the live demo.",
      members: users.map((u) => u._id),
      createdBy: lead._id,
    });
  } else {
    team.members = users.map((u) => u._id);
    await team.save();
  }

  // Clear previous demo projects/tasks/messages for this team so re-runs stay clean
  await Project.deleteMany({ team: team._id });
  await Task.deleteMany({ team: team._id });
  await Message.deleteMany({ team: team._id });

  const now = Date.now();
  const day = 86400000;

  const [pWeb, pMobile, pAnalytics] = await Project.insertMany([
    {
      name: "WorkLoom v2 Launch",
      description: "Core SaaS polish, RBAC hardening, Render + Vercel deployment.",
      team: team._id,
      status: "active",
      progress: 72,
      dueDate: new Date(now + 10 * day),
    },
    {
      name: "Mobile Companion App",
      description: "Flutter cross-platform screens for task tracking on the go.",
      team: team._id,
      status: "active",
      progress: 48,
      dueDate: new Date(now + 24 * day),
    },
    {
      name: "Analytics & Exports",
      description: "Power BI–style team performance charts and automated CSV exports.",
      team: team._id,
      status: "completed",
      progress: 100,
      dueDate: new Date(now - 3 * day),
    },
  ]);

  const tasksData = [
    // Done tasks (spread across all 10 members)
    { title: "Audit JWT refresh & session persistence", status: "done", priority: "urgent", assignee: users[0]._id, project: pWeb._id, dueDate: new Date(now - 5 * day) },
    { title: "Design Silk glassmorphism sidebar", status: "done", priority: "high", assignee: users[1]._id, project: pWeb._id, dueDate: new Date(now - 4 * day) },
    { title: "Build MongoDB SupportTicket model", status: "done", priority: "high", assignee: users[2]._id, project: pWeb._id, dueDate: new Date(now - 3 * day) },
    { title: "Create Donut & Priority SVG charts", status: "done", priority: "medium", assignee: users[3]._id, project: pAnalytics._id, dueDate: new Date(now - 6 * day) },
    { title: "Implement one-click CSV report export", status: "done", priority: "medium", assignee: users[4]._id, project: pAnalytics._id, dueDate: new Date(now - 2 * day) },
    { title: "Set up Flutter theme & navigation", status: "done", priority: "high", assignee: users[5]._id, project: pMobile._id, dueDate: new Date(now - 5 * day) },
    { title: "Build collapsible Settings accordion", status: "done", priority: "low", assignee: users[6]._id, project: pWeb._id, dueDate: new Date(now - 4 * day) },
    { title: "Add hover pen icon to Calendar dates", status: "done", priority: "medium", assignee: users[7]._id, project: pWeb._id, dueDate: new Date(now - 1 * day) },
    { title: "Configure team-scoped Inbox routes", status: "done", priority: "urgent", assignee: users[8]._id, project: pWeb._id, dueDate: new Date(now - 3 * day) },
    { title: "Write API smoke tests for /auth", status: "done", priority: "medium", assignee: users[9]._id, project: pWeb._id, dueDate: new Date(now - 2 * day) },
    { title: "Add avatar sync across AppLayout header", status: "done", priority: "low", assignee: users[0]._id, project: pWeb._id, dueDate: new Date(now - 1 * day) },
    { title: "Optimize MongoDB indexes on tasks", status: "done", priority: "high", assignee: users[2]._id, project: pAnalytics._id, dueDate: new Date(now - 4 * day) },

    // In Progress / Left (upcoming due dates)
    { title: "Finalize Render + Vercel CORS env vars", status: "in-progress", priority: "urgent", assignee: users[0]._id, project: pWeb._id, dueDate: new Date(now + 2 * day) },
    { title: "Polish mobile Kanban swipe gestures", status: "in-progress", priority: "high", assignee: users[5]._id, project: pMobile._id, dueDate: new Date(now + 5 * day) },
    { title: "Add typing indicators to team Inbox", status: "in-progress", priority: "medium", assignee: users[8]._id, project: pWeb._id, dueDate: new Date(now + 4 * day) },
    { title: "Record 60s product demo for README", status: "in-progress", priority: "medium", assignee: users[1]._id, project: pWeb._id, dueDate: new Date(now + 6 * day) },
    { title: "Build Flutter offline cache sync", status: "todo", priority: "high", assignee: users[6]._id, project: pMobile._id, dueDate: new Date(now + 9 * day) },
    { title: "Add weekly digest email template", status: "todo", priority: "low", assignee: users[4]._id, project: pAnalytics._id, dueDate: new Date(now + 11 * day) },
    { title: "QA test dark & light mode contrast", status: "todo", priority: "medium", assignee: users[9]._id, project: pWeb._id, dueDate: new Date(now + 3 * day) },
    { title: "Add keyboard shortcut (Ctrl+K) modal", status: "todo", priority: "medium", assignee: users[3]._id, project: pWeb._id, dueDate: new Date(now + 7 * day) },
    { title: "Draft release changelog v2.0", status: "todo", priority: "low", assignee: users[7]._id, project: pWeb._id, dueDate: new Date(now + 8 * day) },

    // Missed / Overdue (NOT done and due date in the past!)
    { title: "Fix Safari backdrop-filter flicker", status: "in-progress", priority: "high", assignee: users[1]._id, project: pWeb._id, dueDate: new Date(now - 3 * day) },
    { title: "Migrate calendar notes to MongoDB", status: "todo", priority: "urgent", assignee: users[2]._id, project: pWeb._id, dueDate: new Date(now - 2 * day) },
    { title: "Add unit tests for CSV export edge cases", status: "todo", priority: "medium", assignee: users[4]._id, project: pAnalytics._id, dueDate: new Date(now - 5 * day) },
    { title: "Design push notification icons", status: "in-progress", priority: "medium", assignee: users[5]._id, project: pMobile._id, dueDate: new Date(now - 1 * day) },
    { title: "Clean up unused CSS rules in index.css", status: "todo", priority: "low", assignee: users[6]._id, project: pWeb._id, dueDate: new Date(now - 4 * day) },
    { title: "Verify empty-state copy on Projects page", status: "todo", priority: "low", assignee: users[7]._id, project: pWeb._id, dueDate: new Date(now - 2 * day) },
    { title: "Load test team chat with 100 messages", status: "in-progress", priority: "high", assignee: users[9]._id, project: pWeb._id, dueDate: new Date(now - 3 * day) },
  ].map((t, i) => ({
    ...t,
    team: team._id,
    description: `Demo task for ${t.title.toLowerCase()}.`,
    createdAt: new Date(now - (i % 7) * day),
  }));

  await Task.insertMany(tasksData);

  await Message.insertMany([
    { team: team._id, sender: users[0]._id, text: "Hey team! Sprint v2 launch is next week — please clear any overdue items on Reports & Analytics.", readBy: [users[0]._id] },
    { team: team._id, sender: users[2]._id, text: "MongoDB indexes and SupportTicket routes are live. Migrating calendar notes next!", readBy: [users[2]._id] },
    { team: team._id, sender: users[1]._id, text: "Silk glassmorphism sidebar & header are merged. Checking the Safari backdrop-filter flicker now.", readBy: [users[1]._id] },
    { team: team._id, sender: users[8]._id, text: "Inbox team-only channels are tested and notifications are firing correctly.", readBy: [users[8]._id] },
  ]);

  console.log("Seeded 10 members, 3 projects, 28 tasks (Done / Left / Missed), and 4 team messages!");
  console.log("Demo Login: demo@workloom.app / demo1234");
  await mongoose.disconnect();
}

seedDemo().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});