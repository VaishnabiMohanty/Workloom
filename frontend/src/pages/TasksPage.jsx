import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";
import TrashIcon from "../components/TrashIcon";
import { DEMO_MEMBERS, DEMO_TASKS, DEMO_TEAMS, isDemoUser } from "../data/demoData";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function TasksPage() {
  const { teamId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const isDemo = isDemoUser(user) || String(teamId || "").startsWith("demo-");
  const activeTab = searchParams.get("tab") || "board";

  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");

  // Quick-add form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assigneeId, setAssigneeId] = useState("");

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  useEffect(() => {
    setError("");
    if (isDemo) {
      const demoTeam = DEMO_TEAMS.find((t) => t._id === teamId) || DEMO_TEAMS[0];
      setTeam(demoTeam);
      setTasks(DEMO_TASKS);
      setMembers(DEMO_MEMBERS);
      return;
    }

    axios
      .get(`${API}/tasks?teamId=${teamId}`, authHeaders)
      .then((res) => setTasks(Array.isArray(res.data) ? res.data : res.data?.tasks || []))
      .catch((err) => setError(err.response?.data?.message || ""));

    axios
      .get(`${API}/teams`, authHeaders)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const found = list.find((t) => t._id === teamId);
        if (found) {
          setTeam(found);
          setMembers(Array.isArray(found.members) ? found.members : []);
        }
      })
      .catch(() => null);
  }, [teamId, isDemo]);

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (isDemo) {
      const pickedMember = members.find((m) => m._id === assigneeId) || members[0];
      setTasks((prev) => [
        {
          _id: `demo-task-${Date.now()}`,
          title: title.trim(),
          description: description.trim(),
          status: "todo",
          priority: "medium",
          dueDate: dueDate || undefined,
          assignee: pickedMember,
        },
        ...prev,
      ]);
      setTitle("");
      setDescription("");
      setDueDate("");
      setAssigneeId("");
      return;
    }

    try {
      const res = await axios.post(
        `${API}/tasks`,
        { title: title.trim(), description: description.trim(), teamId, status: "todo", dueDate: dueDate || undefined, assignee: assigneeId || undefined },
        authHeaders
      );
      setTasks((prev) => [res.data, ...prev]);
      setTitle("");
      setDescription("");
      setDueDate("");
      setAssigneeId("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create task.");
    }
  };

    const moveTask = (task, nextStatus) => {
    setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t)));
    if (!isDemo) {
      axios.patch(`${API}/tasks/${task._id}`, { status: nextStatus }, authHeaders).catch(() => null);
    }
  };

  const deleteTask = (task) => {
    setTasks((prev) => prev.filter((t) => t._id !== task._id));
    if (!isDemo) {
      axios.delete(`${API}/tasks/${task._id}`, authHeaders).catch((err) => {
        setError(err.response?.data?.message || "Could not delete task.");
      });
    }
  };

  const glassSelectStyle = {
    background: isLight ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: isLight ? "1px solid rgba(255, 255, 255, 0.55)" : "1px solid rgba(255, 255, 255, 0.18)",
    color: "inherit",
    borderRadius: 8,
    padding: "0.3rem 0.55rem",
    fontSize: "0.75rem",
    cursor: "pointer",
    outline: "none",
    colorScheme: isLight ? "light" : "dark",
  };

  const optionStyle = {
    backgroundColor: isLight ? "#efe9ff" : "#1c1233",
    color: isLight ? "#1e1b4b" : "#f5f3ff",
  };

  const isDone = (t) => ["done", "completed"].includes(t.status);
  const columns = [
    { key: "todo", label: "To Do", border: "rgba(168,85,247,0.5)" },
    { key: "in-progress", label: "In Progress", border: "rgba(96,165,250,0.5)" },
    { key: "done", label: "Done", border: "rgba(52,211,153,0.5)" },
  ];

  const tasksWithDue = tasks
    .filter((t) => t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        {/* Header + Tabs */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
          <div style={{ display: "grid", gap: "0.45rem" }}>
            <button
              type="button"
              onClick={() => navigate("/teams")}
              style={{
                justifySelf: "start",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.18)",
                color: "inherit",
                borderRadius: 999,
                padding: "0.3rem 0.85rem",
                fontSize: "0.78rem",
                cursor: "pointer",
              }}
            >
              ← Back to Teams
            </button>
            <h1 style={{ margin: 0, fontSize: "1.85rem", fontWeight: 800 }}>
              {team?.name || "Team Workspace"}
            </h1>
          </div>

          <div
            style={{
              display: "flex",
              gap: "0.35rem",
              padding: "0.3rem",
              borderRadius: 999,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            {[
              { key: "board", label: "Kanban Board" },
              { key: "deadlines", label: "Deadlines" },
              { key: "members", label: "Members" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTab(tab.key)}
                style={{
                  border: "none",
                  borderRadius: 999,
                  padding: "0.42rem 0.95rem",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  background: activeTab === tab.key ? "rgba(255,255,255,0.22)" : "transparent",
                  color: "inherit",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* TAB 1: KANBAN BOARD */}
        {activeTab === "board" && (
          <>
            <form onSubmit={addTask} className="glass-panel" style={{ padding: "0.85rem", display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center" }}>
              <input className="input" style={{ flex: "1 1 180px" }} placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <input className="input" style={{ flex: "1 1 180px" }} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
              <input className="input" type="date" style={{ width: 155, colorScheme: isLight ? "light" : "dark" }} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              <select
                className="input"
                style={{ ...glassSelectStyle, width: 150, padding: "0.55rem 0.7rem", fontSize: "0.84rem" }}
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
              >
                <option value="" style={optionStyle}>Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id} style={optionStyle}>{m.name}</option>
                ))}
              </select>
              <button type="submit" className="btn btn-coral" style={{ borderRadius: "50%", width: 40, height: 40, padding: 0, fontSize: "1.2rem" }}>+</button>
            </form>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
              {columns.map((col) => {
                const items = tasks.filter((t) => (col.key === "done" ? isDone(t) : t.status === col.key));
                return (
                  <div key={col.key} className="glass-panel" style={{ padding: "1.1rem", borderTop: `3px solid ${col.border}`, display: "grid", gap: "0.75rem", alignContent: "start" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong>{col.label}</strong>
                      <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{items.length}</span>
                    </div>

                    {items.length === 0 ? (
                      <div style={{ padding: "1.2rem", textAlign: "center", fontSize: "0.82rem", color: "var(--text-muted)", border: "1px dashed rgba(255,255,255,0.14)", borderRadius: 10 }}>
                        No tasks here
                      </div>
                    ) : (
                      items.map((t) => (
                        <div key={t._id} style={{ padding: "0.8rem", borderRadius: 12, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", display: "grid", gap: "0.45rem" }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}><div style={{ fontSize: "0.88rem", fontWeight: 600 }}>{t.title}</div><button type="button" onClick={() => deleteTask(t)} title="Delete task" aria-label="Delete task" style={{ background: "transparent", border: "none", color: "#fca5a5", cursor: "pointer", padding: "0.15rem", display: "grid", placeItems: "center", flexShrink: 0 }}><TrashIcon /></button></div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem", fontSize: "0.72rem", color: "var(--text-muted)" }}>
                            <span>{t.assignee?.name || "Unassigned"}</span>
                            {t.dueDate && <span>Due {new Date(t.dueDate).toLocaleDateString()}</span>}
                          </div>
                          <select
                            value={isDone(t) ? "done" : t.status}
                            onChange={(e) => moveTask(t, e.target.value)}
                            style={glassSelectStyle}
                          >
                            <option value="todo" style={optionStyle}>To Do</option>
                            <option value="in-progress" style={optionStyle}>In Progress</option>
                            <option value="done" style={optionStyle}>Done</option>
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* TAB 2: DEADLINES */}
        {activeTab === "deadlines" && (
          <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "0.85rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Upcoming &amp; Past Deadlines</h2>
              <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{tasksWithDue.length} scheduled</span>
            </div>

            {tasksWithDue.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>
                No tasks with deadlines yet. Add a due date to a task on the Kanban Board to see it here.
              </p>
            ) : (
              <div style={{ display: "grid", gap: "0.6rem" }}>
                {tasksWithDue.map((t) => {
                  const done = isDone(t);
                  const overdue = !done && new Date(t.dueDate) < new Date();
                  return (
                    <div
                      key={t._id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "1rem",
                        padding: "0.75rem 1rem",
                        borderRadius: 12,
                        background: "rgba(255,255,255,0.05)",
                        border: `1px solid ${overdue ? "rgba(248,113,113,0.4)" : "rgba(255,255,255,0.1)"}`,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{t.title}</div>
                        <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                          {t.assignee?.name || "Unassigned"} • {t.priority || "medium"} priority
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                          {new Date(t.dueDate).toLocaleDateString()}
                        </span>
                        <span
                          style={{
                            fontSize: "0.68rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            padding: "0.18rem 0.55rem",
                            borderRadius: 999,
                            background: done ? "rgba(52,211,153,0.2)" : overdue ? "rgba(248,113,113,0.22)" : "rgba(96,165,250,0.2)",
                            color: done ? "#6ee7b7" : overdue ? "#fca5a5" : "#93c5fd",
                          }}
                        >
                          {done ? "Done" : overdue ? "Overdue" : "Upcoming"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MEMBERS */}
        {activeTab === "members" && (
          <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
              Team Members ({members.length})
            </h2>

            {members.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>
                No members assigned to this team yet.
              </p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "0.85rem" }}>
                {members.map((m) => {
                  const memberTasks = tasks.filter((t) => (t.assignee?._id || t.assignee) === m._id);
                  const doneCount = memberTasks.filter(isDone).length;
                  return (
                    <div
                      key={m._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.85rem",
                        padding: "0.85rem 1rem",
                        borderRadius: 12,
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          display: "grid",
                          placeItems: "center",
                          fontSize: "0.8rem",
                          fontWeight: 800,
                          background: "linear-gradient(135deg, rgba(168,85,247,0.65), rgba(255,138,101,0.7))",
                          flexShrink: 0,
                          overflow: "hidden",
                        }}
                      >
                        {(() => {
                          const isMe = m._id === user?._id || m._id === user?.id || (m.email && m.email === user?.email);
                          const pic = m.avatar || (isMe ? user?.avatar : "") || "";
                          const displayName = isMe ? (user?.name || m.name) : m.name;
                          return pic ? (
                            <img src={pic} alt={displayName || "Member"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            (displayName || "U").slice(0, 2).toUpperCase()
                          );
                        })()}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {m.name}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", textTransform: "capitalize" }}>
                          {(m.role || "member").replace("_", " ")} • {doneCount}/{memberTasks.length} done
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}