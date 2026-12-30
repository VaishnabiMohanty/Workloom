import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";
import { DEMO_TEAMS, DEMO_TASKS, isDemoUser } from "../data/demoData";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function TeamsPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const isDemo = isDemoUser(user);

  const [teams, setTeams] = useState([]);
  const [error, setError] = useState("");

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  useEffect(() => {
    if (isDemo) {
      setTeams(DEMO_TEAMS);
      return;
    }
    axios
      .get(`${API}/teams`, authHeaders)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.teams || [];
        setTeams(list);
      })
      .catch((err) => setError(err.response?.data?.message || ""));
  }, [isDemo]);

  const demoDone = DEMO_TASKS.filter((t) => ["done", "completed"].includes(t.status)).length;
  const demoTotal = DEMO_TASKS.length;
  const demoPct = demoTotal > 0 ? Math.round((demoDone / demoTotal) * 100) : 0;

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.4rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.9rem", fontWeight: 800 }}>Your Teams</h1>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.88rem", color: "var(--text-muted)" }}>
              Open a workspace to manage its board, deadlines, and members.
            </p>
          </div>
          <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
            {teams.length} workspace{teams.length === 1 ? "" : "s"}
          </span>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {teams.length === 0 ? (
          <div className="glass-panel" style={{ padding: "2.5rem", textAlign: "center", color: "var(--text-muted)" }}>
            No teams yet.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(460px, 1fr))", gap: "1.25rem" }}>
            {teams.map((team) => {
              const members = Array.isArray(team.members) ? team.members : [];
              const shown = members.slice(0, 8);
              const extra = Math.max(0, members.length - shown.length);

              return (
                <div
                  key={team._id}
                  className="glass-panel"
                  style={{
                    padding: "1.75rem 1.85rem",
                    display: "grid",
                    gap: "1.35rem",
                    minHeight: 210,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1.25rem" }}>
                    <div style={{ display: "grid", gap: "0.35rem" }}>
                      <h2 style={{ margin: 0, fontSize: "1.35rem", fontWeight: 800 }}>{team.name}</h2>
                      <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)", lineHeight: 1.45 }}>
                        {team.description || `${members.length} team members collaborating on WorkLoom.`}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="btn btn-coral"
                      onClick={() => navigate(`/teams/${team._id}?tab=board`)}
                      style={{
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        padding: "0.6rem 1.2rem",
                        fontSize: "0.88rem",
                        fontWeight: 700,
                      }}
                    >
                      Open Board →
                    </button>
                  </div>

                  {/* Quick stats row for fuller look */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "0.75rem",
                      padding: "0.85rem 1rem",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Members</div>
                      <div style={{ fontSize: "1.15rem", fontWeight: 800 }}>{members.length}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Tasks</div>
                      <div style={{ fontSize: "1.15rem", fontWeight: 800 }}>{isDemo ? demoTotal : "—"}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Progress</div>
                      <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "#6ee7b7" }}>{isDemo ? `${demoPct}%` : "—"}</div>
                    </div>
                  </div>

                  {/* Avatar Row */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                      {shown.map((m) => (
                        <div
                          key={m._id || m.email || m.name}
                          title={m.name || "Member"}
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            background: "linear-gradient(135deg, rgba(168,85,247,0.65), rgba(255,138,101,0.7))",
                            border: "2px solid rgba(255,255,255,0.28)",
                          }}
                        >
                          {(m.name || "U").slice(0, 2).toUpperCase()}
                        </div>
                      ))}
                      {extra > 0 && (
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            background: "rgba(255,255,255,0.12)",
                            border: "1px solid rgba(255,255,255,0.25)",
                          }}
                        >
                          +{extra}
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        type="button"
                        onClick={() => navigate(`/teams/${team._id}?tab=deadlines`)}
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          border: "1px solid rgba(255,255,255,0.18)",
                          color: "inherit",
                          borderRadius: 999,
                          padding: "0.35rem 0.85rem",
                          fontSize: "0.76rem",
                          cursor: "pointer",
                        }}
                      >
                        Deadlines
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/teams/${team._id}?tab=members`)}
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          border: "1px solid rgba(255,255,255,0.18)",
                          color: "inherit",
                          borderRadius: 999,
                          padding: "0.35rem 0.85rem",
                          fontSize: "0.76rem",
                          cursor: "pointer",
                        }}
                      >
                        Members
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}