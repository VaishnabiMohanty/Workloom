import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DEMO_FALLBACK_TASKS = (() => {
  const now = Date.now();
  const d = 86400000;
  const members = [
    { _id: "m1", name: "Demo User" },
    { _id: "m2", name: "Aarav Patel" },
    { _id: "m3", name: "Ananya Roy" },
    { _id: "m4", name: "Rohan Das" },
    { _id: "m5", name: "Priya Nair" },
    { _id: "m6", name: "Kabir Sen" },
    { _id: "m7", name: "Meera Verma" },
    { _id: "m8", name: "Siddharth Rao" },
    { _id: "m9", name: "Ishita Bose" },
    { _id: "m10", name: "Vikram Joshi" },
  ];
  return [
    { title: "Audit JWT refresh & session persistence", status: "done", priority: "urgent", assignee: members[0], dueDate: new Date(now - 5 * d), createdAt: new Date(now - 6 * d) },
    { title: "Add avatar sync across AppLayout header", status: "done", priority: "low", assignee: members[0], dueDate: new Date(now - 1 * d), createdAt: new Date(now - 4 * d) },
    { title: "Finalize Render + Vercel CORS env vars", status: "in-progress", priority: "urgent", assignee: members[0], dueDate: new Date(now + 2 * d), createdAt: new Date(now - 2 * d) },
    { title: "Design Silk glassmorphism sidebar", status: "done", priority: "high", assignee: members[1], dueDate: new Date(now - 4 * d), createdAt: new Date(now - 5 * d) },
    { title: "Record 60s product demo for README", status: "in-progress", priority: "medium", assignee: members[1], dueDate: new Date(now + 6 * d), createdAt: new Date(now - 1 * d) },
    { title: "Fix Safari backdrop-filter flicker", status: "in-progress", priority: "high", assignee: members[1], dueDate: new Date(now - 3 * d), createdAt: new Date(now - 3 * d) },
    { title: "Build MongoDB SupportTicket model", status: "done", priority: "high", assignee: members[2], dueDate: new Date(now - 3 * d), createdAt: new Date(now - 6 * d) },
    { title: "Optimize MongoDB indexes on tasks", status: "done", priority: "high", assignee: members[2], dueDate: new Date(now - 4 * d), createdAt: new Date(now - 5 * d) },
    { title: "Migrate calendar notes to MongoDB", status: "todo", priority: "urgent", assignee: members[2], dueDate: new Date(now - 2 * d), createdAt: new Date(now - 2 * d) },
    { title: "Create Donut & Priority SVG charts", status: "done", priority: "medium", assignee: members[3], dueDate: new Date(now - 6 * d), createdAt: new Date(now - 6 * d) },
    { title: "Add keyboard shortcut (Ctrl+K) modal", status: "todo", priority: "medium", assignee: members[3], dueDate: new Date(now + 7 * d), createdAt: new Date(now - 1 * d) },
    { title: "Implement one-click CSV report export", status: "done", priority: "medium", assignee: members[4], dueDate: new Date(now - 2 * d), createdAt: new Date(now - 4 * d) },
    { title: "Add weekly digest email template", status: "todo", priority: "low", assignee: members[4], dueDate: new Date(now + 11 * d), createdAt: new Date(now - 2 * d) },
    { title: "Add unit tests for CSV export edge cases", status: "todo", priority: "medium", assignee: members[4], dueDate: new Date(now - 5 * d), createdAt: new Date(now - 5 * d) },
    { title: "Set up Flutter theme & navigation", status: "done", priority: "high", assignee: members[5], dueDate: new Date(now - 5 * d), createdAt: new Date(now - 6 * d) },
    { title: "Polish mobile Kanban swipe gestures", status: "in-progress", priority: "high", assignee: members[5], dueDate: new Date(now + 5 * d), createdAt: new Date(now - 1 * d) },
    { title: "Design push notification icons", status: "in-progress", priority: "medium", assignee: members[5], dueDate: new Date(now - 1 * d), createdAt: new Date(now - 3 * d) },
    { title: "Build collapsible Settings accordion", status: "done", priority: "low", assignee: members[6], dueDate: new Date(now - 4 * d), createdAt: new Date(now - 4 * d) },
    { title: "Build Flutter offline cache sync", status: "todo", priority: "high", assignee: members[6], dueDate: new Date(now + 9 * d), createdAt: new Date(now - 2 * d) },
    { title: "Clean up unused CSS rules in index.css", status: "todo", priority: "low", assignee: members[6], dueDate: new Date(now - 4 * d), createdAt: new Date(now - 5 * d) },
    { title: "Add hover pen icon to Calendar dates", status: "done", priority: "medium", assignee: members[7], dueDate: new Date(now - 1 * d), createdAt: new Date(now - 3 * d) },
    { title: "Draft release changelog v2.0", status: "todo", priority: "low", assignee: members[7], dueDate: new Date(now + 8 * d), createdAt: new Date(now - 1 * d) },
    { title: "Verify empty-state copy on Projects page", status: "todo", priority: "low", assignee: members[7], dueDate: new Date(now - 2 * d), createdAt: new Date(now - 2 * d) },
    { title: "Configure team-scoped Inbox routes", status: "done", priority: "urgent", assignee: members[8], dueDate: new Date(now - 3 * d), createdAt: new Date(now - 5 * d) },
    { title: "Add typing indicators to team Inbox", status: "in-progress", priority: "medium", assignee: members[8], dueDate: new Date(now + 4 * d), createdAt: new Date(now - 2 * d) },
    { title: "Write API smoke tests for /auth", status: "done", priority: "medium", assignee: members[9], dueDate: new Date(now - 2 * d), createdAt: new Date(now - 4 * d) },
    { title: "QA test dark & light mode contrast", status: "todo", priority: "medium", assignee: members[9], dueDate: new Date(now + 3 * d), createdAt: new Date(now - 1 * d) },
    { title: "Load test team chat with 100 messages", status: "in-progress", priority: "high", assignee: members[9], dueDate: new Date(now - 3 * d), createdAt: new Date(now - 3 * d) },
  ];
})();

function DonutChart({ segments, total }) {
  const size = 160;
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", flexWrap: "wrap", justifyContent: "center" }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} />
          {total > 0 &&
            segments.map((seg) => {
              const pct = seg.value / total;
              const dash = pct * circumference;
              const el = (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dasharray 0.4s ease" }}
                />
              );
              offset += dash;
              return el;
            })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", pointerEvents: "none" }}>
          <div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, lineHeight: 1 }}>{total}</div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>Tasks</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gap: "0.55rem", minWidth: 140 }}>
        {segments.map((seg) => (
          <div key={seg.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", fontSize: "0.84rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: seg.color }} />
              <span>{seg.label}</span>
            </div>
            <strong>{seg.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function PriorityBarChart({ items }) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  return (
    <div style={{ display: "grid", gap: "0.85rem" }}>
      {items.map((item) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return (
          <div key={item.label} style={{ display: "grid", gap: "0.3rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
              <span style={{ fontWeight: 600 }}>{item.label}</span>
              <span style={{ color: "var(--text-muted)" }}>{item.value}</span>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${item.value > 0 ? Math.max(pct, 6) : 0}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: item.color,
                  transition: "width 0.35s ease",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TrendAreaChart({ points }) {
  const w = 520;
  const h = 150;
  const pad = 16;
  const maxVal = Math.max(1, ...points.map((p) => p.value));
  const stepX = (w - pad * 2) / Math.max(1, points.length - 1);

  const coords = points.map((p, i) => ({
    x: pad + i * stepX,
    y: h - pad - (p.value / maxVal) * (h - pad * 2),
    ...p,
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${h - pad} L ${coords[0].x} ${h - pad} Z`;

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg viewBox={`0 0 ${w} ${h + 22}`} style={{ width: "100%", height: "auto", display: "block" }}>
        <defs>
          <linearGradient id="wlArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#wlArea)" />
        <path d={linePath} fill="none" stroke="#ff8a65" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="4" fill="#ff8a65" stroke="#ffffff" strokeWidth="1.5" />
            <text x={c.x} y={h + 14} textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="11">
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function ReportsPage() {
  const { token, user } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [stats, setStats] = useState({ total: 0, completed: 0, inProgress: 0, overdue: 0, teamsCount: 0, projectsCount: 0 });
  const [tasks, setTasks] = useState([]);

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/overview`, authHeaders).catch(() => ({ data: {} })),
      axios.get(`${API}/tasks`, authHeaders).catch(() => ({ data: [] })),
    ]).then(([ov, tk]) => {
      if (ov.data?.stats) setStats(ov.data.stats);
      const list = Array.isArray(tk.data) ? tk.data : (tk.data?.tasks || []);
      const isDemo = user?.email === "demo@workloom.app"; setTasks(list.length > 0 ? list : (isDemo ? DEMO_FALLBACK_TASKS : []));
    });
  }, []);

  const isDone = (t) => ["done", "completed"].includes(t.status);
  const isMissed = (t) => !isDone(t) && t.dueDate && new Date(t.dueDate) < new Date();

  const summary = useMemo(() => {
    const total = tasks.length || stats.total;
    const done = tasks.filter(isDone).length;
    const missed = tasks.filter(isMissed).length;
    const left = Math.max(0, total - done - missed);
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, left, missed, completionRate };
  }, [tasks, stats]);

  const statusSegments = useMemo(
    () => [
      { label: "Done", value: summary.done, color: "#34d399" },
      { label: "Left (Upcoming)", value: summary.left, color: "#60a5fa" },
      { label: "Missed (Overdue)", value: summary.missed, color: "#f87171" },
    ],
    [summary]
  );

  const priorityBars = useMemo(() => {
    const count = (p) => tasks.filter((t) => (t.priority || "medium") === p).length;
    return [
      { label: "Urgent", value: count("urgent"), color: "#f87171" },
      { label: "High", value: count("high"), color: "#fb923c" },
      { label: "Medium", value: count("medium"), color: "#fbbf24" },
      { label: "Low", value: count("low"), color: "#60a5fa" },
    ];
  }, [tasks]);

  // Per-member performance breakdown (Done / Left / Missed)
  const memberStats = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      const id = t.assignee?._id || t.assignee || "unassigned";
      const name = t.assignee?.name || "Unassigned";
      if (!map[id]) map[id] = { id, name, done: 0, left: 0, missed: 0, total: 0 };
      map[id].total += 1;
      if (isDone(t)) map[id].done += 1;
      else if (isMissed(t)) map[id].missed += 1;
      else map[id].left += 1;
    });
    return Object.values(map).sort((a, b) => b.done - a.done || b.total - a.total);
  }, [tasks]);

  const trendPoints = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    tasks.forEach((t) => {
      const d = new Date(t.createdAt || Date.now());
      if (!isNaN(d)) counts[d.getDay()] += 1;
    });
    return days.map((label, i) => ({ label, value: counts[i] }));
  }, [tasks]);

  const exportCsv = () => {
    const header = "Title,Assignee,Status,Priority,Due Date,State\n";
    const rows = tasks
      .map((t) => {
        const state = isDone(t) ? "Done" : isMissed(t) ? "Missed" : "Left";
        return `"${(t.title || "").replace(/"/g, '""')}","${t.assignee?.name || "Unassigned"}",${t.status || "todo"},${t.priority || "medium"},${t.dueDate ? new Date(t.dueDate).toLocaleDateString() : ""},${state}`;
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workloom-team-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700 }}>Reports &amp; Analytics</h1>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Work done, work left, missed deadlines, and individual performance across your team.
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={exportCsv}
            style={{
              background: isLight ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.22)",
              color: "inherit",
            }}
          >
            Export CSV
          </button>
        </div>

        {/* 4 KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #a855f7" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Completion Rate</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.3rem" }}>{summary.completionRate}%</div>
          </div>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #34d399" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Work Done</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.3rem", color: "#34d399" }}>{summary.done}</div>
          </div>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #60a5fa" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Work Left</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.3rem", color: "#60a5fa" }}>{summary.left}</div>
          </div>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #f87171" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Missed / Overdue</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.3rem", color: "#f87171" }}>{summary.missed}</div>
          </div>
        </div>

        {/* Power BI–style Charts Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
          <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>Done vs Left vs Missed</h2>
            <DonutChart segments={statusSegments} total={summary.total} />
          </div>

          <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>Tasks by Priority</h2>
            <PriorityBarChart items={priorityBars} />
          </div>
        </div>

        {/* Team Member Performance Breakdown */}
        <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>
              Team Member Performance ({memberStats.length} Members)
            </h2>
            <div style={{ display: "flex", gap: "0.9rem", fontSize: "0.75rem", color: "var(--text-muted)" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399" }} /> Done
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#60a5fa" }} /> Left
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#f87171" }} /> Missed
              </span>
            </div>
          </div>

          {memberStats.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)" }}>
              No assigned tasks yet — run <code>node src/seedDemo.js</code> to load the 10-member demo team.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "0.85rem" }}>
              {memberStats.map((m) => {
                const donePct = m.total ? (m.done / m.total) * 100 : 0;
                const leftPct = m.total ? (m.left / m.total) * 100 : 0;
                const missedPct = m.total ? (m.missed / m.total) * 100 : 0;

                return (
                  <div
                    key={m.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(150px, 190px) 1fr auto",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "0.6rem 0.75rem",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: "50%",
                          display: "grid",
                          placeItems: "center",
                          fontSize: "0.7rem",
                          fontWeight: 800,
                          background: "linear-gradient(135deg, rgba(168,85,247,0.6), rgba(255,138,101,0.65))",
                          flexShrink: 0,
                        }}
                      >
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontSize: "0.86rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {m.name}
                      </span>
                    </div>

                    <div style={{ height: 12, borderRadius: 999, background: "rgba(255,255,255,0.08)", display: "flex", overflow: "hidden" }}>
                      {donePct > 0 && <div title={`Done: ${m.done}`} style={{ width: `${donePct}%`, background: "#34d399" }} />}
                      {leftPct > 0 && <div title={`Left: ${m.left}`} style={{ width: `${leftPct}%`, background: "#60a5fa" }} />}
                      {missedPct > 0 && <div title={`Missed: ${m.missed}`} style={{ width: `${missedPct}%`, background: "#f87171" }} />}
                    </div>

                    <div style={{ fontSize: "0.76rem", display: "flex", gap: "0.6rem", whiteSpace: "nowrap" }}>
                      <span style={{ color: "#6ee7b7" }}>{m.done}D</span>
                      <span style={{ color: "#93c5fd" }}>{m.left}L</span>
                      <span style={{ color: "#fca5a5" }}>{m.missed}M</span>
                      <strong style={{ minWidth: 34, textAlign: "right" }}>{Math.round(donePct)}%</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Weekly Trend Area Chart */}
        <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "0.9rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>Weekly Task Activity</h2>
            <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>Tasks created by day</span>
          </div>
          <TrendAreaChart points={trendPoints} />
        </div>
      </div>
    </AppLayout>
  );
}