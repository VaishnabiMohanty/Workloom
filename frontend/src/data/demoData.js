export function isDemoUser(user) {
  return user?.email === "demo@workloom.app";
}

const now = Date.now();
const d = 86400000;

export const DEMO_MEMBERS = [
  { _id: "m1", name: "Demo User", email: "demo@workloom.app", role: "member" },
  { _id: "m2", name: "Aarav Patel", email: "aarav.demo@workloom.app", role: "member" },
  { _id: "m3", name: "Ananya Roy", email: "ananya.demo@workloom.app", role: "team_lead" },
  { _id: "m4", name: "Rohan Das", email: "rohan.demo@workloom.app", role: "member" },
  { _id: "m5", name: "Priya Nair", email: "priya.demo@workloom.app", role: "member" },
  { _id: "m6", name: "Kabir Sen", email: "kabir.demo@workloom.app", role: "member" },
  { _id: "m7", name: "Meera Verma", email: "meera.demo@workloom.app", role: "member" },
  { _id: "m8", name: "Siddharth Rao", email: "sid.demo@workloom.app", role: "member" },
  { _id: "m9", name: "Ishita Bose", email: "ishita.demo@workloom.app", role: "member" },
  { _id: "m10", name: "Vikram Joshi", email: "vikram.demo@workloom.app", role: "member" },
];

export const DEMO_TEAMS = [
  {
    _id: "demo-team-1",
    name: "WorkLoom Core Team",
    description: "10-member product, design, backend, and QA squad for the live demo.",
    members: DEMO_MEMBERS,
    createdBy: DEMO_MEMBERS[2],
  },
];

export const DEMO_PROJECTS = [
  {
    _id: "demo-proj-1",
    name: "WorkLoom v2 Launch",
    description: "Core SaaS polish, RBAC hardening, Render + Vercel deployment.",
    team: DEMO_TEAMS[0],
    status: "active",
    progress: 72,
    dueDate: new Date(now + 10 * d).toISOString(),
  },
  {
    _id: "demo-proj-2",
    name: "Mobile Companion App",
    description: "Flutter cross-platform screens for task tracking on the go.",
    team: DEMO_TEAMS[0],
    status: "active",
    progress: 48,
    dueDate: new Date(now + 24 * d).toISOString(),
  },
  {
    _id: "demo-proj-3",
    name: "Analytics & Exports",
    description: "Power BI-style team performance charts and automated CSV exports.",
    team: DEMO_TEAMS[0],
    status: "completed",
    progress: 100,
    dueDate: new Date(now - 3 * d).toISOString(),
  },
];

export const DEMO_TASKS = [
  { _id: "t1", title: "Audit JWT refresh & session persistence", status: "done", priority: "urgent", assignee: DEMO_MEMBERS[0], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 5 * d).toISOString(), createdAt: new Date(now - 6 * d).toISOString() },
  { _id: "t2", title: "Add avatar sync across AppLayout header", status: "done", priority: "low", assignee: DEMO_MEMBERS[0], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 1 * d).toISOString(), createdAt: new Date(now - 4 * d).toISOString() },
  { _id: "t3", title: "Finalize Render + Vercel CORS env vars", status: "in-progress", priority: "urgent", assignee: DEMO_MEMBERS[0], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now + 2 * d).toISOString(), createdAt: new Date(now - 2 * d).toISOString() },
  { _id: "t4", title: "Design Silk glassmorphism sidebar", status: "done", priority: "high", assignee: DEMO_MEMBERS[1], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 4 * d).toISOString(), createdAt: new Date(now - 5 * d).toISOString() },
  { _id: "t5", title: "Record 60s product demo for README", status: "in-progress", priority: "medium", assignee: DEMO_MEMBERS[1], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now + 6 * d).toISOString(), createdAt: new Date(now - 1 * d).toISOString() },
  { _id: "t6", title: "Fix Safari backdrop-filter flicker", status: "in-progress", priority: "high", assignee: DEMO_MEMBERS[1], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 3 * d).toISOString(), createdAt: new Date(now - 3 * d).toISOString() },
  { _id: "t7", title: "Build MongoDB SupportTicket model", status: "done", priority: "high", assignee: DEMO_MEMBERS[2], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 3 * d).toISOString(), createdAt: new Date(now - 6 * d).toISOString() },
  { _id: "t8", title: "Optimize MongoDB indexes on tasks", status: "done", priority: "high", assignee: DEMO_MEMBERS[2], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[2], dueDate: new Date(now - 4 * d).toISOString(), createdAt: new Date(now - 5 * d).toISOString() },
  { _id: "t9", title: "Migrate calendar notes to MongoDB", status: "todo", priority: "urgent", assignee: DEMO_MEMBERS[2], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 2 * d).toISOString(), createdAt: new Date(now - 2 * d).toISOString() },
  { _id: "t10", title: "Create Donut & Priority SVG charts", status: "done", priority: "medium", assignee: DEMO_MEMBERS[3], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[2], dueDate: new Date(now - 6 * d).toISOString(), createdAt: new Date(now - 6 * d).toISOString() },
  { _id: "t11", title: "Add keyboard shortcut (Ctrl+K) modal", status: "todo", priority: "medium", assignee: DEMO_MEMBERS[3], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now + 7 * d).toISOString(), createdAt: new Date(now - 1 * d).toISOString() },
  { _id: "t12", title: "Implement one-click CSV report export", status: "done", priority: "medium", assignee: DEMO_MEMBERS[4], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[2], dueDate: new Date(now - 2 * d).toISOString(), createdAt: new Date(now - 4 * d).toISOString() },
  { _id: "t13", title: "Add weekly digest email template", status: "todo", priority: "low", assignee: DEMO_MEMBERS[4], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[2], dueDate: new Date(now + 11 * d).toISOString(), createdAt: new Date(now - 2 * d).toISOString() },
  { _id: "t14", title: "Add unit tests for CSV export edge cases", status: "todo", priority: "medium", assignee: DEMO_MEMBERS[4], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[2], dueDate: new Date(now - 5 * d).toISOString(), createdAt: new Date(now - 5 * d).toISOString() },
  { _id: "t15", title: "Set up Flutter theme & navigation", status: "done", priority: "high", assignee: DEMO_MEMBERS[5], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[1], dueDate: new Date(now - 5 * d).toISOString(), createdAt: new Date(now - 6 * d).toISOString() },
  { _id: "t16", title: "Polish mobile Kanban swipe gestures", status: "in-progress", priority: "high", assignee: DEMO_MEMBERS[5], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[1], dueDate: new Date(now + 5 * d).toISOString(), createdAt: new Date(now - 1 * d).toISOString() },
  { _id: "t17", title: "Design push notification icons", status: "in-progress", priority: "medium", assignee: DEMO_MEMBERS[5], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[1], dueDate: new Date(now - 1 * d).toISOString(), createdAt: new Date(now - 3 * d).toISOString() },
  { _id: "t18", title: "Build collapsible Settings accordion", status: "done", priority: "low", assignee: DEMO_MEMBERS[6], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 4 * d).toISOString(), createdAt: new Date(now - 4 * d).toISOString() },
  { _id: "t19", title: "Build Flutter offline cache sync", status: "todo", priority: "high", assignee: DEMO_MEMBERS[6], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[1], dueDate: new Date(now + 9 * d).toISOString(), createdAt: new Date(now - 2 * d).toISOString() },
  { _id: "t20", title: "Clean up unused CSS rules in index.css", status: "todo", priority: "low", assignee: DEMO_MEMBERS[6], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 4 * d).toISOString(), createdAt: new Date(now - 5 * d).toISOString() },
  { _id: "t21", title: "Add hover pen icon to Calendar dates", status: "done", priority: "medium", assignee: DEMO_MEMBERS[7], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 1 * d).toISOString(), createdAt: new Date(now - 3 * d).toISOString() },
  { _id: "t22", title: "Draft release changelog v2.0", status: "todo", priority: "low", assignee: DEMO_MEMBERS[7], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now + 8 * d).toISOString(), createdAt: new Date(now - 1 * d).toISOString() },
  { _id: "t23", title: "Verify empty-state copy on Projects page", status: "todo", priority: "low", assignee: DEMO_MEMBERS[7], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 2 * d).toISOString(), createdAt: new Date(now - 2 * d).toISOString() },
  { _id: "t24", title: "Configure team-scoped Inbox routes", status: "done", priority: "urgent", assignee: DEMO_MEMBERS[8], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 3 * d).toISOString(), createdAt: new Date(now - 5 * d).toISOString() },
  { _id: "t25", title: "Add typing indicators to team Inbox", status: "in-progress", priority: "medium", assignee: DEMO_MEMBERS[8], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now + 4 * d).toISOString(), createdAt: new Date(now - 2 * d).toISOString() },
  { _id: "t26", title: "Write API smoke tests for /auth", status: "done", priority: "medium", assignee: DEMO_MEMBERS[9], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 2 * d).toISOString(), createdAt: new Date(now - 4 * d).toISOString() },
  { _id: "t27", title: "QA test dark & light mode contrast", status: "todo", priority: "medium", assignee: DEMO_MEMBERS[9], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now + 3 * d).toISOString(), createdAt: new Date(now - 1 * d).toISOString() },
  { _id: "t28", title: "Load test team chat with 100 messages", status: "in-progress", priority: "high", assignee: DEMO_MEMBERS[9], team: DEMO_TEAMS[0], project: DEMO_PROJECTS[0], dueDate: new Date(now - 3 * d).toISOString(), createdAt: new Date(now - 3 * d).toISOString() },
];

export const DEMO_MESSAGES = [
  { _id: "msg1", team: "demo-team-1", sender: DEMO_MEMBERS[0], text: "Hey team! Sprint v2 launch is next week — please clear any overdue items on Reports & Analytics.", createdAt: new Date(now - 3 * 3600000).toISOString() },
  { _id: "msg2", team: "demo-team-1", sender: DEMO_MEMBERS[2], text: "MongoDB indexes and SupportTicket routes are live. Migrating calendar notes next!", createdAt: new Date(now - 2 * 3600000).toISOString() },
  { _id: "msg3", team: "demo-team-1", sender: DEMO_MEMBERS[1], text: "Silk glassmorphism sidebar & header are merged. Checking the Safari backdrop-filter flicker now.", createdAt: new Date(now - 1 * 3600000).toISOString() },
  { _id: "msg4", team: "demo-team-1", sender: DEMO_MEMBERS[8], text: "Inbox team-only channels are tested and notifications are firing correctly.", createdAt: new Date(now - 20 * 60000).toISOString() },
];