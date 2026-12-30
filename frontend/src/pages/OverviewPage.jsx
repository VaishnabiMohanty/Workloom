import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";
import { DEMO_TASKS, DEMO_TEAMS, DEMO_PROJECTS, isDemoUser } from "../data/demoData";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DEMO_ACTIVITY = [
  { text: "Demo User completed 'Audit JWT refresh & session persistence'", time: "2h ago" },
  { text: "Ananya Roy built MongoDB SupportTicket model", time: "4h ago" },
  { text: "Aarav Patel designed Silk glassmorphism sidebar", time: "1d ago" },
  { text: "Ishita Bose configured team-scoped Inbox routes", time: "1d ago" },
];

export default function OverviewPage() {
  const { user, token } = useAuth();
  const isDemo = isDemoUser(user);

  const [stats, setStats] = useState({ total: 0, completed: 0, inProgress: 0, overdue: 0, teamsCount: 0, projectsCount: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [error, setError] = useState("");

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  useEffect(() => {
    const applyDemo = () => {
      const done = DEMO_TASKS.filter((t) => ["done", "completed"].includes(t.status)).length;
      const overdue = DEMO_TASKS.filter((t) => !["done", "completed"].includes(t.status) && new Date(t.dueDate) < new Date()).length;
      const inProgress = DEMO_TASKS.filter((t) => t.status === "in-progress").length;
      setStats({
        total: DEMO_TASKS.length,
        completed: done,
        inProgress,
        overdue,
        teamsCount: DEMO_TEAMS.length,
        projectsCount: DEMO_PROJECTS.length,
      });
      setRecentTasks(DEMO_TASKS.slice(0, 5));
      setRecentActivity(DEMO_ACTIVITY);
    };

    if (isDemo) {
      applyDemo();
      return;
    }

    axios
      .get(`${API}/overview`, authHeaders)
      .then((res) => {
        if (res.data?.stats) setStats(res.data.stats);
        setRecentTasks(Array.isArray(res.data?.recentTasks) ? res.data.recentTasks : []);
        setRecentActivity(Array.isArray(res.data?.recentActivity) ? res.data.recentActivity : []);
      })
      .catch((err) => setError(err.response?.data?.message || ""));
  }, [isDemo]);

  const progress = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const todayStr = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const firstName = (user?.name || "there").split(" ")[0];

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div>
          <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>{todayStr}</div>
          <h1 style={{ margin: "0.15rem 0 0", fontSize: "2rem", fontWeight: 800 }}>Welcome back, {firstName}</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #a855f7" }}>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Total Tasks</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.25rem" }}>{stats.total}</div>
          </div>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #34d399" }}>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Completed</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.25rem" }}>{stats.completed}</div>
          </div>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #60a5fa" }}>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>In Progress</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.25rem" }}>{stats.inProgress}</div>
          </div>
          <div className="glass-panel" style={{ padding: "1.25rem", borderTop: "3px solid #f87171" }}>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Overdue</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.25rem" }}>{stats.overdue}</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(260px, 1fr)", gap: "1rem" }}>
          <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: "1rem" }}>Task Completion Progress</span>
              <strong>{progress}%</strong>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ width: `${progress}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #a855f7, #ff8a65)", transition: "width 0.35s ease" }} />
            </div>

            <div style={{ fontWeight: 700, fontSize: "0.98rem", marginTop: "0.4rem" }}>Recent Tasks</div>
            {recentTasks.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>
                No tasks yet. Create your first task to see it here.
              </p>
            ) : (
              <div style={{ display: "grid", gap: "0.55rem" }}>
                {recentTasks.map((t) => (
                  <div
                    key={t._id || t.title}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.65rem 0.85rem",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.88rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {t.title}
                      </div>
                      <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                        {t.assignee?.name || "Unassigned"} • {t.priority || "medium"}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        padding: "0.18rem 0.55rem",
                        borderRadius: 999,
                        background: ["done", "completed"].includes(t.status) ? "rgba(52,211,153,0.2)" : "rgba(96,165,250,0.2)",
                        color: ["done", "completed"].includes(t.status) ? "#6ee7b7" : "#93c5fd",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "0.9rem", alignContent: "start" }}>
            <div style={{ fontWeight: 700, fontSize: "1rem" }}>Workspace Summary</div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Active Teams</span>
              <strong>{stats.teamsCount}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Active Projects</span>
              <strong>{stats.projectsCount}</strong>
            </div>

            <div style={{ fontWeight: 700, fontSize: "0.95rem", marginTop: "0.5rem" }}>Recent Activity</div>
            {recentActivity.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-muted)" }}>No recent activity logged yet.</p>
            ) : (
              <div style={{ display: "grid", gap: "0.6rem" }}>
                {recentActivity.map((a, i) => (
                  <div key={i} style={{ fontSize: "0.8rem", lineHeight: 1.4, borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "0.45rem" }}>
                    <div>{a.text || a.message}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{a.time || ""}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}