import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";
import { DEMO_TASKS, isDemoUser } from "../data/demoData";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function MyTasksPage() {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const isDemo = isDemoUser(user);

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  useEffect(() => {
    if (isDemo) {
      setTasks(DEMO_TASKS.slice(0, 9));
      return;
    }
    axios
      .get(`${API}/tasks`, authHeaders)
      .then((res) => setTasks(Array.isArray(res.data) ? res.data : res.data?.tasks || []))
      .catch(() => setTasks([]));
  }, [isDemo]);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (isDemo) {
      setTasks((prev) => [
        { _id: `demo-${Date.now()}`, title: title.trim(), status: "todo", priority, dueDate: dueDate || undefined, assignee: user },
        ...prev,
      ]);
      setTitle("");
      setDueDate("");
      return;
    }
    try {
      const res = await axios.post(`${API}/tasks`, { title: title.trim(), priority, status: "todo", dueDate: dueDate || undefined }, authHeaders);
      setTasks((prev) => [res.data, ...prev]);
      setTitle("");
      setDueDate("");
    } catch {
      // ignore
    }
  };

  const moveTask = (task, nextStatus) => {
    setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t)));
    if (!isDemo) {
      axios.patch(`${API}/tasks/${task._id}`, { status: nextStatus }, authHeaders).catch(() => null);
    }
  };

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
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.8rem", fontWeight: 800 }}>My Tasks</h1>
          <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>{tasks.length} tasks total</div>
        </div>

        <form onSubmit={addTask} className="glass-panel" style={{ padding: "0.85rem", display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center" }}>
          <input
            className="input"
            style={{ flex: "1 1 240px" }}
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <select
            className="input"
            style={{ ...glassSelectStyle, width: 130, padding: "0.55rem 0.7rem", fontSize: "0.85rem" }}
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
            style={{ width: 165, colorScheme: isLight ? "light" : "dark" }}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <button type="submit" className="btn btn-coral" style={{ borderRadius: "50%", width: 40, height: 40, padding: 0, fontSize: "1.2rem" }}>+</button>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
          {columns.map((col) => {
            const items = tasks.filter((t) => (col.key === "done" ? ["done", "completed"].includes(t.status) : t.status === col.key));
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
                      <div style={{ fontSize: "0.88rem", fontWeight: 600 }}>{t.title}</div>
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