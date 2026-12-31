import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";
import { DEMO_MESSAGES, DEMO_TEAMS, isDemoUser } from "../data/demoData";
import { socket } from "../lib/socket";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DEMO_NOTIFICATIONS = [
  { _id: "n1", text: "Ananya Roy mentioned you in WorkLoom Core Team", time: "2h ago" },
  { _id: "n2", text: "Sprint Demo & Release Review is scheduled for today", time: "4h ago" },
  { _id: "n3", text: "7 overdue tasks need attention in Reports & Analytics", time: "1d ago" },
];

export default function InboxPage() {
  const { user, token } = useAuth();
  const isDemo = isDemoUser(user);

  const [tab, setTab] = useState("messages");
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  // Mark notifications as read whenever Inbox is opened
  useEffect(() => {
    if (isDemo || !activeToken) return;
    axios
      .patch(`${API}/notifications/read-all`, {}, authHeaders)
      .then(() => {
        localStorage.setItem("workloom_unread_inbox", "0");
        window.dispatchEvent(new Event("workloom-unread-updated"));
      })
      .catch(() => {});
  }, [isDemo, activeToken]);

  // Load teams & auto-select the first team immediately
  useEffect(() => {
    setError("");
    if (isDemo) {
      setTeams(DEMO_TEAMS);
      setSelectedTeam(DEMO_TEAMS[0]);
      setMessages(DEMO_MESSAGES);
      setNotifications(DEMO_NOTIFICATIONS);
      return;
    }

    axios
      .get(`${API}/teams`, authHeaders)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.teams || [];
        setTeams(list);
        if (list.length > 0) {
          setSelectedTeam(list[0]);
        }
      })
      .catch((err) => setError(err.response?.data?.message || ""));
  }, [isDemo]);

  // Fetch messages whenever selectedTeam changes
  useEffect(() => {
    if (!selectedTeam) return;
    const teamId = selectedTeam._id;

    if (isDemo || String(teamId).startsWith("demo-")) {
      setMessages(DEMO_MESSAGES);
      return;
    }

    axios
      .get(`${API}/messages/${teamId}`, authHeaders)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.messages || [];
        setMessages(list);
      })
      .catch((err) => setError(err.response?.data?.message || ""));
  }, [selectedTeam, isDemo]);

  // Real-time Socket.io listener for non-demo teams
  useEffect(() => {
    if (!selectedTeam || isDemo || String(selectedTeam._id).startsWith("demo-")) return;

    socket.connect();
    socket.emit("join_team", selectedTeam._id);

    const onReceive = (msg) => setMessages((prev) => [...prev, msg]);
    socket.on("receive_message", onReceive);

    return () => {
      socket.emit("leave_team", selectedTeam._id);
      socket.off("receive_message", onReceive);
    };
  }, [selectedTeam, isDemo]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !selectedTeam) return;

    const newText = draft.trim();
    setDraft("");

    if (isDemo || String(selectedTeam._id).startsWith("demo-")) {
      setMessages((prev) => [
        ...prev,
        {
          _id: `demo-msg-${Date.now()}`,
          team: selectedTeam._id,
          sender: user || { _id: "m1", name: "Demo User" },
          text: newText,
          createdAt: new Date().toISOString(),
        },
      ]);
      return;
    }

    try {
      const res = await axios.post(
    `${API}/messages/${selectedTeam._id}`,
      { text: newText },
      authHeaders
      );
      setMessages((prev) => [...prev, res.data]);
      socket.emit("send_message", { teamId: selectedTeam._id, message: res.data });
    } catch (err) {
      setError(err.response?.data?.message || "Could not send message.");
    }
  };

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.9rem", fontWeight: 800 }}>Inbox</h1>

          <div
            style={{
              display: "flex",
              gap: "0.3rem",
              padding: "0.3rem",
              borderRadius: 999,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            {[
              { key: "messages", label: "Messages" },
              { key: "notifications", label: "Notifications" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                style={{
                  border: "none",
                  borderRadius: 999,
                  padding: "0.4rem 0.95rem",
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  background: tab === item.key ? "rgba(255,255,255,0.22)" : "transparent",
                  color: "inherit",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {tab === "messages" ? (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 280px) minmax(0, 1fr)", gap: "1rem", minHeight: 460 }}>
            <div className="glass-panel" style={{ padding: "1.1rem", display: "grid", gap: "0.65rem", alignContent: "start" }}>
              <div style={{ fontSize: "0.74rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--text-muted)", textTransform: "uppercase" }}>
                Your Teams
              </div>

              {teams.length === 0 ? (
                <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>No teams yet.</div>
              ) : (
                teams.map((t) => {
                  const active = selectedTeam?._id === t._id;
                  const count = Array.isArray(t.members) ? t.members.length : 0;
                  return (
                    <button
                      key={t._id}
                      type="button"
                      onClick={() => setSelectedTeam(t)}
                      style={{
                        textAlign: "left",
                        padding: "0.75rem 0.9rem",
                        borderRadius: 12,
                        cursor: "pointer",
                        background: active ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.05)",
                        border: active ? "1px solid rgba(255,255,255,0.32)" : "1px solid rgba(255,255,255,0.1)",
                        color: "inherit",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{t.name}</div>
                      <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                        {count} member{count === 1 ? "" : "s"}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="glass-panel" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
              <div style={{ display: "grid", gap: "0.9rem" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
                    {selectedTeam ? selectedTeam.name : "Select a team"}
                  </h2>
                  <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                    Team-only messages • visible only to members of this team
                  </div>
                </div>

                {messages.length === 0 ? (
                  <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                    No messages yet — say hi to your team!
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: "0.65rem", maxHeight: 330, overflowY: "auto", paddingRight: "0.25rem" }}>
                    {messages.map((m) => {
                      const isMe = (m.sender?._id || m.sender) === (user?._id || "m1") || m.sender?.email === user?.email;
                      const senderName = isMe ? "You" : (m.sender?.name || "Teammate");
                      const timeStr = m.createdAt
                        ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                        : "";

                      return (
                        <div
                          key={m._id}
                          style={{
                            justifySelf: isMe ? "end" : "start",
                            maxWidth: "78%",
                            padding: "0.7rem 0.95rem",
                            borderRadius: 12,
                            background: isMe ? "rgba(255, 138, 101, 0.22)" : "rgba(255,255,255,0.08)",
                            border: isMe ? "1px solid rgba(255, 138, 101, 0.4)" : "1px solid rgba(255,255,255,0.14)",
                          }}
                        >
                          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.2rem" }}>
                            <strong style={{ color: "inherit" }}>{senderName}</strong>{timeStr ? ` • ${timeStr}` : ""}
                          </div>
                          <div style={{ fontSize: "0.86rem", lineHeight: 1.4 }}>{m.text}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <form onSubmit={sendMessage} style={{ display: "flex", gap: "0.65rem", alignItems: "center" }}>
                <input
                  className="input"
                  style={{ flex: 1 }}
                  placeholder={selectedTeam ? `Message ${selectedTeam.name}...` : "Select a team first"}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={!selectedTeam}
                />
                <button type="submit" className="btn btn-coral" disabled={!selectedTeam || !draft.trim()}>
                  Send
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: "1.35rem", display: "grid", gap: "0.75rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700 }}>Notifications</h2>
            {notifications.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)" }}>You're all caught up!</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.75rem 0.95rem",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    fontSize: "0.86rem",
                  }}
                >
                  <span>{n.text}</span>
                  <span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{n.time}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}