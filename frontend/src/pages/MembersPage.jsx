import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function MembersPage() {
  const { user, token } = useAuth();
  const [members, setMembers] = useState([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  const load = async (query = "") => {
    try {
      const res = await axios.get(`${API}/members?q=${encodeURIComponent(query)}`, authHeaders);
      setMembers(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Access restricted to Admins and Team Leads.");
    }
  };

  useEffect(() => {
    load(q);
  }, [q]);

  const updateRole = async (id, role) => {
    try {
      await axios.patch(`${API}/members/${id}/role`, { role }, authHeaders);
      load(q);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update role.");
    }
  };

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700 }}>Members</h1>
          <input className="input" placeholder="Search name or email..." value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 280 }} />
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="glass-panel" style={{ padding: "1rem", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--text-muted)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <th style={{ padding: "0.65rem" }}>Name</th>
                <th style={{ padding: "0.65rem" }}>Email</th>
                <th style={{ padding: "0.65rem" }}>Role</th>
                <th style={{ padding: "0.65rem" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <td style={{ padding: "0.65rem", fontWeight: 600 }}>{m.name}</td>
                  <td style={{ padding: "0.65rem", color: "var(--text-muted)" }}>{m.email}</td>
                  <td style={{ padding: "0.65rem" }}>
                    {user?.role === "admin" ? (
                      <select className="input" value={m.role} onChange={(e) => updateRole(m._id, e.target.value)}>
                        <option value="admin">Admin</option>
                        <option value="team_lead">Team Lead</option>
                        <option value="member">Member</option>
                      </select>
                    ) : (
                      <span style={{ textTransform: "capitalize" }}>{m.role.replace("_", " ")}</span>
                    )}
                  </td>
                  <td style={{ padding: "0.65rem", textTransform: "capitalize" }}>{m.status || "active"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}