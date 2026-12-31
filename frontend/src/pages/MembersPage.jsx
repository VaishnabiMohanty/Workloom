import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const NEW_TEAM_VALUE = "__new__";

export default function MembersPage() {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [members, setMembers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [newTeamName, setNewTeamName] = useState("");
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  const load = async (query = "") => {
    try {
      const [mRes, tRes] = await Promise.all([
        axios.get(`${API}/members?q=${encodeURIComponent(query)}`, authHeaders),
        axios.get(`${API}/teams`, authHeaders),
      ]);
      setMembers(mRes.data || []);
      const teamList = Array.isArray(tRes.data) ? tRes.data : [];
      setTeams(teamList);
      if (!selectedTeamId && teamList.length > 0) {
        setSelectedTeamId(teamList[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not load members.");
    }
  };

  useEffect(() => {
    load(q);
  }, [q]);

  const isCreatingNew = selectedTeamId === NEW_TEAM_VALUE;

  const createNewTeam = async () => {
    const cleanName = newTeamName.trim();
    if (!cleanName) {
      setError("Please enter a name for the new team.");
      return null;
    }
    setCreatingTeam(true);
    setError("");
    try {
      const res = await axios.post(`${API}/teams`, { name: cleanName }, authHeaders);
      const created = res.data?.team || res.data;
      if (!created?._id) {
        setError("Team created, but could not load it. Please refresh.");
        return null;
      }
      setTeams((prev) => [created, ...prev]);
      setSelectedTeamId(created._id);
      setNewTeamName("");
      setSuccess(`Team "${created.name}" created.`);
      return created;
    } catch (err) {
      setError(err.response?.data?.message || "Could not create new team.");
      return null;
    } finally {
      setCreatingTeam(false);
    }
  };

  const updateRole = async (id, role) => {
    setError("");
    setSuccess("");
    try {
      await axios.patch(`${API}/members/${id}/role`, { role }, authHeaders);
      setSuccess("Member role updated.");
      load(q);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update role.");
    }
  };

  const addMemberToTeam = async (member) => {
    setError("");
    setSuccess("");
    let targetTeamId = selectedTeamId;
    let targetTeamName = teams.find((t) => t._id === selectedTeamId)?.name || "team";

    if (isCreatingNew) {
      const created = await createNewTeam();
      if (!created) return;
      targetTeamId = created._id;
      targetTeamName = created.name;
    } else if (!targetTeamId) {
      setError("Please select an existing team or choose '+ New Team...'.");
      return;
    }

    try {
      await axios.post(
        `${API}/teams/${targetTeamId}/members`,
        { email: member.email, userId: member._id },
        authHeaders
      );
      setSuccess(`${member.name} added to ${targetTeamName}.`);
      load(q);
    } catch (err) {
      setError(err.response?.data?.message || "Could not add member to team.");
    }
  };

  const removeMemberFromTeam = async (member) => {
    setError("");
    setSuccess("");
    try {
      await axios.delete(`${API}/teams/${selectedTeamId}/members/${member._id}`, authHeaders);
      const teamName = teams.find((t) => t._id === selectedTeamId)?.name || "team";
      setSuccess(`${member.name} removed from ${teamName}.`);
      load(q);
    } catch (err) {
      setError(err.response?.data?.message || "Could not remove member.");
    }
  };

  const leaveSelectedTeam = async () => {
    setError("");
    setSuccess("");
    try {
      await axios.delete(`${API}/teams/${selectedTeamId}/members/me`, authHeaders);
      setSuccess("You left the team.");
      setSelectedTeamId("");
      load(q);
    } catch (err) {
      setError(err.response?.data?.message || "Could not leave team.");
    }
  };

  const optionStyle = {
    backgroundColor: isLight ? "#efe9ff" : "#1c1233",
    color: isLight ? "#1e1b4b" : "#f5f3ff",
  };

  const selectedTeam = isCreatingNew ? null : teams.find((t) => t._id === selectedTeamId);
  const isMemberInSelectedTeam = (memberId) => {
    if (!selectedTeam) return false;
    return (selectedTeam.members || []).some((m) => (m._id || m) === memberId);
  };
  const isOwnerOfSelectedTeam = (memberId) => {
    if (!selectedTeam) return false;
    const ownerId = selectedTeam.owner?._id || selectedTeam.owner;
    return ownerId === memberId;
  };

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700 }}>Members</h1>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Manage roles, add or remove users, and leave teams.
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center" }}>
            <select
              className="input"
              value={selectedTeamId}
              onChange={(e) => {
                setSelectedTeamId(e.target.value);
                setError("");
                setSuccess("");
              }}
              style={{ width: 195, colorScheme: isLight ? "light" : "dark" }}
            >
              {teams.map((t) => (
                <option key={t._id} value={t._id} style={optionStyle}>
                  Team: {t.name}
                </option>
              ))}
              <option value={NEW_TEAM_VALUE} style={optionStyle}>
                + New Team...
              </option>
            </select>

            {isCreatingNew && (
              <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
                <input
                  className="input"
                  placeholder="Enter new team name..."
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      createNewTeam();
                    }
                  }}
                  style={{ width: 200 }}
                  autoFocus
                />
                <button
                  type="button"
                  className="btn btn-coral"
                  disabled={creatingTeam}
                  onClick={createNewTeam}
                  style={{ whiteSpace: "nowrap", fontSize: "0.8rem", padding: "0.5rem 0.85rem" }}
                >
                  {creatingTeam ? "Creating..." : "Create"}
                </button>
              </div>
            )}

            {selectedTeam && !isOwnerOfSelectedTeam(user?._id) && (
              <button
                type="button"
                className="btn"
                style={{ fontSize: "0.78rem", background: "rgba(239,68,68,0.18)", border: "1px solid rgba(248,113,113,0.4)", color: "#fecaca" }}
                onClick={leaveSelectedTeam}
              >
                Leave Team
              </button>
            )}
            <input
              className="input"
              placeholder="Search name or email..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              style={{ maxWidth: 260 }}
            />
          </div>
        </div>

        {error && (
          <div style={{ padding: "0.65rem 0.9rem", borderRadius: 10, background: "rgba(239,68,68,0.18)", border: "1px solid rgba(248,113,113,0.45)", color: "#fecaca", fontSize: "0.84rem" }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ padding: "0.65rem 0.9rem", borderRadius: 10, background: "rgba(52,211,153,0.18)", border: "1px solid rgba(52,211,153,0.45)", color: "#a7f3d0", fontSize: "0.84rem" }}>
            {success}
          </div>
        )}

        <div className="glass-panel" style={{ padding: "1rem", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--text-muted)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <th style={{ padding: "0.65rem" }}>Name</th>
                <th style={{ padding: "0.65rem" }}>Email</th>
                <th style={{ padding: "0.65rem" }}>Role</th>
                <th style={{ padding: "0.65rem" }}>Status</th>
                {user?.role === "admin" && <th style={{ padding: "0.65rem" }}>Team Action</th>}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const alreadyInTeam = isMemberInSelectedTeam(m._id);
                const isOwner = isOwnerOfSelectedTeam(m._id);
                return (
                  <tr key={m._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <td style={{ padding: "0.65rem", fontWeight: 600 }}>{m.name}</td>
                    <td style={{ padding: "0.65rem", color: "var(--text-muted)" }}>{m.email}</td>
                    <td style={{ padding: "0.65rem" }}>
                      {user?.role === "admin" ? (
                        <select
                          className="input"
                          value={m.role}
                          onChange={(e) => updateRole(m._id, e.target.value)}
                          style={{ colorScheme: isLight ? "light" : "dark" }}
                        >
                          <option value="admin" style={optionStyle}>Admin</option>
                          <option value="team_lead" style={optionStyle}>Team Lead</option>
                          <option value="member" style={optionStyle}>Member</option>
                        </select>
                      ) : (
                        <span style={{ textTransform: "capitalize" }}>{m.role.replace("_", " ")}</span>
                      )}
                    </td>
                    <td style={{ padding: "0.65rem", textTransform: "capitalize" }}>{m.status || "active"}</td>
                    {user?.role === "admin" && (
                      <td style={{ padding: "0.65rem" }}>
                        {isOwner ? (
                          <span style={{ fontSize: "0.78rem", color: "#c4b5fd", fontWeight: 600 }}>Owner</span>
                        ) : alreadyInTeam ? (
                          <button
                            type="button"
                            className="btn"
                            style={{ fontSize: "0.78rem", padding: "0.35rem 0.7rem", background: "rgba(239,68,68,0.18)", border: "1px solid rgba(248,113,113,0.4)", color: "#fecaca" }}
                            onClick={() => removeMemberFromTeam(m)}
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-coral"
                            style={{ fontSize: "0.78rem", padding: "0.35rem 0.7rem" }}
                            onClick={() => addMemberToTeam(m)}
                          >
                            + Add to Team
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}