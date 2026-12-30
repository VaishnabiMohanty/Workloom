import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";
import { DEMO_TASKS, isDemoUser } from "../data/demoData";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const DEMO_STORAGE_KEY = "workloom_demo_my_tasks";

function TrashIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

export default function MyTasksPage() {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const isLight = theme === "light";
  const isDemo = isDemoUser(user);
  const inputRef = useRef(null);

  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState("");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const searchQuery = (searchParams.get("q") || "").trim().toLowerCase();

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  useEffect(() => {
    if (searchParams.get("new") === "1" && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchParams]);

  useEffect(() => {
    if (isDemo) {
      try {
        const saved = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || "null");
        if (Array.isArray(saved) && saved.length > 0) {
          setTasks(saved);
          return;
        }
      } catch {
        // ignore storage errors
      }
      setTasks(DEMO_TASKS.slice(0, 9));
      return;
    }

    axios
      .get(`${API}/tasks`, authHeaders)
      .then((res) => setTasks(Array.isArray(res.data) ? res.data : res.data?.tasks || []))
      .catch(() => setTasks([]));

    axios
      .get(`${API}/teams`, authHeaders)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.teams || [];
        setTeams(list);
      })
      .catch(() => setTeams([]));
  }, [isDemo]);

  const saveDemoTasks = (nextTasks) => {
    setTasks(nextTasks);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(nextTasks));
    } catch {
      // ignore storage errors
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a task title first.");
      return;
    }

    if (isDemo) {
      const newDemoTask = {
        _id: `demo-${Date.now()}`,
        title: trimmed,
        status: "todo",
        priority,
        dueDate: dueDate || undefined,
        assignee: user,
      };
      saveDemoTasks([newDemoTask, ...tasks]);
      setTitle("");
      setDueDate("");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: trimmed,
        priority,
        status: "todo",
        dueDate: dueDate || undefined,
        ...(teamId ? { teamId } : {}),
      };
      const res = await axios.post(`${API}/tasks`, payload, authHeaders);
      const created = res.data?.task || res.data;
      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setDueDate("");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Could not create task. Please try again.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const moveTask = (task, nextStatus) => {
    const updated = tasks.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t));
    if (isDemo) {
      saveDemoTasks(updated);
      return;
    }
    setTasks(updated);
    axios.patch(`${API}/tasks/${task._id}`, { status: nextStatus }, authHeaders).catch(() => null);
  };

  const deleteTask = (task) => {
    const updated = tasks.filter((t) => t._id !== task._id);
    if (isDemo) {
      saveDemoTasks(updated);
      return;
    }
    setTasks(updated);
    axios.delete(`${API}/tasks/${task._id}`, authHeaders).catch((err) => {
      setError(err.response?.data?.message || "Could not delete task.");
    });
  };

  const filteredTasks = searchQuery
    ? tasks.filter(
        (t) =>
          (t.title || "").toLowerCase().includes(searchQuery) ||
          (t.priority || "").toLowerCase().includes(searchQuery) ||
          (t.status || "").toLowerCase().includes(searchQuery)
      )
    : tasks;

  const glassSelectStyle = {
    background: isLight ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: isLight ? "1px solid rgba(255, 255, 255, 0.55)" : "1px solid rgba(255, 255, 255, 0.18)",
    color: "inherit",
    borderRadius: 8,
    padding: "0.3rem 0.5rem",
    fontSize: "0.76rem",
    cursor: "pointer",
    outline: "none",
    colorScheme: isLight ? "light" : "dark",
  };

  const optionStyle = {
    backgroundColor: isLight ? "#efe9ff" : "#1c1233",
    color: isLight ? "#1e1b4b" : "#f5f3ff",
  };

  const columns = [
    { key: "todo", label: "To Do", border: "rgba(168,85,247,0.45)" },
    { key: "in-progress", label: "In Progress", border: "rgba(96,165,250,0.45)" },
    { key: "done", label: "Done", border: "rgba(52,211,153,0.45)" },
  ];

  return (
    <AppLayout onQuickCreate={() => inputRef.current?.focus()}>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "0.5rem" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.8rem", fontWeight: 800 }}>My Tasks</h1>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              {filteredTasks.length} tasks {searchQuery ? `matching "${searchParams.get("q")}"` : "total"}
            </div>
          </div>
          {searchQuery && (
            <button
              type="button"
              className="btn"
              style={{ fontSize: "0.78rem", padding: "0.35rem 0.7rem" }}
              onClick={() => setSearchParams({})}
            >
              Clear search
            </button>
          )}
        </div>

        <form onSubmit={addTask} className="glass-panel" style={{ padding: "0.85rem", display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center" }}>
          <input
            ref={inputRef}
            className="input"
            style={{ flex: "1 1 220px" }}
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
          />
          {!isDemo && (
            <select
              className="input"
              style={{ ...glassSelectStyle, width: 170, padding: "0.55rem 0.7rem", fontSize: "0.85rem" }}
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
            >
              <option value="" style={optionStyle}>No team (Personal)</option>
              {teams.map((tm) => (
                <option key={tm._id} value={tm._id} style={optionStyle}>
                  {tm.name}
                </option>
              ))}
            </select>
          )}
          <select
            className="input"
            style={{ ...glassSelectStyle, width: 120, padding: "0.55rem 0.7rem", fontSize: "0.85rem" }}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low" style={optionStyle}>Low</option>
            <option value="medium" style={optionStyle}>Medium</option>
            <option value="high" style={optionStyle}>High</option>
            <option value="urgent" style={optionStyle}>Urgent</option>
          </select>
          <input
            className="input"
            type="date"
            style={{ width: 160, colorScheme: isLight ? "light" : "dark" }}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-coral"
            style={{ borderRadius: "50%", width: 40, height: 40, padding: 0, fontSize: "1.2rem", cursor: submitting ? "wait" : "pointer" }}
          >
            +
          </button>
        </form>

        {error && (
          <div style={{ padding: "0.65rem 0.9rem", borderRadius: 10, background: "rgba(239,68,68,0.18)", border: "1px solid rgba(248,113,113,0.45)", color: "#fecaca", fontSize: "0.84rem" }}>
            {error}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
          {columns.map((col) => {
            const items = filteredTasks.filter((t) => (col.key === "done" ? ["done", "completed"].includes(t.status) : t.status === col.key));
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
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                        <div style={{ fontSize: "0.88rem", fontWeight: 600 }}>{t.title}</div>
                        <button
                          type="button"
                          onClick={() => deleteTask(t)}
                          title="Delete task"
                          aria-label="Delete task"
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#fca5a5",
                            cursor: "pointer",
                            padding: "0.15rem",
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem", fontSize: "0.72rem", color: "var(--text-muted)" }}>
                        <span style={{ textTransform: "capitalize" }}>{t.priority || "medium"}</span>
                        {t.dueDate && <span>Due {new Date(t.dueDate).toLocaleDateString()}</span>}
                      </div>
                      <select
                        value={["done", "completed"].includes(t.status) ? "done" : t.status}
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
      </div>
    </AppLayout>
  );
}