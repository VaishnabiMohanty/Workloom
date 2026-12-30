import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";
import TrashIcon from "../components/TrashIcon";
import { DEMO_PROJECTS, isDemoUser } from "../data/demoData";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STATUS_META = {
  active: { label: "Active", bg: "rgba(52, 211, 153, 0.2)", border: "rgba(52, 211, 153, 0.45)", color: "#6ee7b7" },
  on_hold: { label: "On Hold", bg: "rgba(251, 191, 36, 0.2)", border: "rgba(251, 191, 36, 0.45)", color: "#fde68a" },
  completed: { label: "Completed", bg: "rgba(96, 165, 250, 0.2)", border: "rgba(96, 165, 250, 0.45)", color: "#93c5fd" },
};

export default function ProjectsPage() {
  const { token, user } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    team: "",
    status: "active",
    dueDate: "",
    progress: 0,
  });

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  const loadLocal = () => {
    try {
      return JSON.parse(localStorage.getItem("workloom_projects") || "[]");
    } catch {
      return [];
    }
  };

  const saveLocal = (list) => {
    localStorage.setItem("workloom_projects", JSON.stringify(list));
  };

  useEffect(() => {
    axios
      .get(`${API}/projects`, authHeaders)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.projects || [];
        const local = loadLocal(); setProjects(list.length > 0 ? list : (local.length > 0 ? local : (isDemoUser(user) ? DEMO_PROJECTS : [])));
      })
      .catch(() => {
        const local = loadLocal(); setProjects(local.length > 0 ? local : (isDemoUser(user) ? DEMO_PROJECTS : []));
      });

    axios
      .get(`${API}/teams`, authHeaders)
      .then((res) => setTeams(Array.isArray(res.data) ? res.data : []))
      .catch(() => setTeams([]));
  }, []);

  const filteredProjects = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((p) => (p.status || "active") === filter);
  }, [projects, filter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      team: form.team || undefined,
      status: form.status,
      dueDate: form.dueDate || undefined,
      progress: Number(form.progress) || 0,
    };

    try {
      const res = await axios.post(`${API}/projects`, payload, authHeaders);
      const created = res.data?.project || res.data;
      const next = [created, ...projects];
      setProjects(next);
      saveLocal(next);
    } catch {
      // Fallback to localStorage if backend route differs
      const selectedTeam = teams.find((t) => t._id === form.team);
      const localProject = {
        _id: `local-${Date.now()}`,
        ...payload,
        team: selectedTeam || null,
        createdAt: new Date().toISOString(),
      };
      const next = [localProject, ...projects];
      setProjects(next);
      saveLocal(next);
    } finally {
      setSaving(false);
      setShowModal(false);
      setForm({ name: "", description: "", team: "", status: "active", dueDate: "", progress: 0 });
    }
  };

  const updateStatus = async (project, nextStatus) => {
    const nextProgress = nextStatus === "completed" ? 100 : project.progress || 0;
    const updatedList = projects.map((p) =>
      p._id === project._id ? { ...p, status: nextStatus, progress: nextProgress } : p
    );
    setProjects(updatedList);
    saveLocal(updatedList);

    if (!String(project._id).startsWith("local-")) {
      axios
        .patch(`${API}/projects/${project._id}`, { status: nextStatus, progress: nextProgress }, authHeaders)
        .catch(() => null);
    }
  };

  const deleteProject = async (project) => {
    const next = projects.filter((p) => p._id !== project._id);
    setProjects(next);
    saveLocal(next);

    if (!String(project._id).startsWith("local-")) {
      axios.delete(`${API}/projects/${project._id}`, authHeaders).catch(() => null);
    }
  };

  const glassFieldStyle = {
    width: "100%",
    background: isLight ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: isLight ? "1px solid rgba(255, 255, 255, 0.55)" : "1px solid rgba(255, 255, 255, 0.18)",
    color: "inherit",
    borderRadius: "10px",
    padding: "0.58rem 0.85rem",
    outline: "none",
    colorScheme: isLight ? "light" : "dark",
    fontFamily: "inherit",
  };

  const optionStyle = {
    backgroundColor: isLight ? "#efe9ff" : "#1c1233",
    color: isLight ? "#1e1b4b" : "#f5f3ff",
  };

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.65rem", fontWeight: 700 }}>Projects</h1>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Organize initiatives, track progress, and assign them to your teams.
            </p>
          </div>
          <button type="button" className="btn btn-coral" onClick={() => setShowModal(true)}>
            + New Project
          </button>
        </div>

        {/* Filter Pills */}
        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
          {[
            { key: "all", label: `All (${projects.length})` },
            { key: "active", label: "Active" },
            { key: "on_hold", label: "On Hold" },
            { key: "completed", label: "Completed" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className="btn"
              onClick={() => setFilter(tab.key)}
              style={{
                padding: "0.4rem 0.9rem",
                fontSize: "0.82rem",
                opacity: filter === tab.key ? 1 : 0.7,
                background: filter === tab.key ? (isLight ? "#ffffff" : "rgba(255,255,255,0.2)") : "rgba(255,255,255,0.07)",
                color: filter === tab.key && isLight ? "#1e1b4b" : "inherit",
                border: "1px solid rgba(255,255,255,0.18)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Empty State or Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div
            className="glass-panel"
            style={{
              padding: "2.5rem 1.5rem",
              textAlign: "center",
              display: "grid",
              gap: "0.75rem",
              justifyItems: "center",
            }}
          >
            <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>
              {filter === "all" ? "No projects created yet" : "No projects match this filter"}
            </div>
            <p style={{ margin: 0, maxWidth: 420, fontSize: "0.86rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
              Start by creating your first project to group tasks, set deadlines, and monitor completion progress.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "1rem" }}>
            {filteredProjects.map((project) => {
              const statusKey = project.status || "active";
              const meta = STATUS_META[statusKey] || STATUS_META.active;
              const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
              const teamName = typeof project.team === "object" ? project.team?.name : teams.find((t) => t._id === project.team)?.name;

              return (
                <div
                  key={project._id}
                  className="glass-panel"
                  style={{ padding: "1.25rem", display: "grid", gap: "0.85rem", alignContent: "space-between" }}
                >
                  <div style={{ display: "grid", gap: "0.5rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.6rem" }}>
                      <h2 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 700 }}>{project.name}</h2>
                      <span
                        style={{
                          fontSize: "0.66rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          padding: "0.18rem 0.55rem",
                          borderRadius: 999,
                          background: meta.bg,
                          border: `1px solid ${meta.border}`,
                          color: meta.color,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {project.description && (
                      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.45 }}>
                        {project.description}
                      </p>
                    )}

                    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      {teamName && <span>Team: <strong style={{ color: "inherit" }}>{teamName}</strong></span>}
                      {project.dueDate && <span>Due: <strong style={{ color: "inherit" }}>{new Date(project.dueDate).toLocaleDateString()}</strong></span>}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ display: "grid", gap: "0.35rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem" }}>
                      <span style={{ color: "var(--text-muted)" }}>Progress</span>
                      <strong>{progress}%</strong>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${progress}%`,
                          height: "100%",
                          borderRadius: 999,
                          background: "linear-gradient(90deg, #a855f7, #ff8a65)",
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                  </div>

                  {/* Footer Controls */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", paddingTop: "0.35rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                    <select
                      aria-label="Project status"
                      value={statusKey}
                      onChange={(e) => updateStatus(project, e.target.value)}
                      style={{ ...glassFieldStyle, width: "auto", padding: "0.3rem 0.55rem", fontSize: "0.76rem", cursor: "pointer" }}
                    >
                      <option value="active" style={optionStyle}>Active</option>
                      <option value="on_hold" style={optionStyle}>On Hold</option>
                      <option value="completed" style={optionStyle}>Completed</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => deleteProject(project)}
                      title="Delete project"
                      aria-label="Delete project"
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#fca5a5",
                        cursor: "pointer",
                        padding: "0.25rem",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(10, 6, 20, 0.55)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            display: "grid",
            placeItems: "center",
            zIndex: 100,
            padding: "1rem",
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="glass-panel"
            style={{ width: "100%", maxWidth: 460, padding: "1.5rem", display: "grid", gap: "0.9rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700 }}>Create New Project</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{ background: "transparent", border: "none", color: "inherit", fontSize: "1.25rem", cursor: "pointer" }}
              >
                ×
              </button>
            </div>

            <label style={{ display: "grid", gap: "0.3rem", fontSize: "0.82rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Project Name *</span>
              <input
                style={glassFieldStyle}
                required
                placeholder="e.g. WorkLoom v2 Launch"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </label>

            <label style={{ display: "grid", gap: "0.3rem", fontSize: "0.82rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Description</span>
              <textarea
                rows={3}
                style={{ ...glassFieldStyle, resize: "vertical" }}
                placeholder="Brief goal or scope of this project..."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <label style={{ display: "grid", gap: "0.3rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Team</span>
                <select
                  style={{ ...glassFieldStyle, cursor: "pointer" }}
                  value={form.team}
                  onChange={(e) => setForm((f) => ({ ...f, team: e.target.value }))}
                >
                  <option value="" style={optionStyle}>No team</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id} style={optionStyle}>{t.name}</option>
                  ))}
                </select>
              </label>

              <label style={{ display: "grid", gap: "0.3rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Status</span>
                <select
                  style={{ ...glassFieldStyle, cursor: "pointer" }}
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                >
                  <option value="active" style={optionStyle}>Active</option>
                  <option value="on_hold" style={optionStyle}>On Hold</option>
                  <option value="completed" style={optionStyle}>Completed</option>
                </select>
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <label style={{ display: "grid", gap: "0.3rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Due Date</span>
                <input
                  type="date"
                  style={glassFieldStyle}
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                />
              </label>

              <label style={{ display: "grid", gap: "0.3rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Initial Progress ({form.progress}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={form.progress}
                  onChange={(e) => setForm((f) => ({ ...f, progress: e.target.value }))}
                  style={{ marginTop: "0.55rem", cursor: "pointer" }}
                />
              </label>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", marginTop: "0.3rem" }}>
              <button
                type="button"
                className="btn"
                onClick={() => setShowModal(false)}
                style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)" }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-coral" disabled={saving}>
                {saving ? "Creating..." : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  );
}