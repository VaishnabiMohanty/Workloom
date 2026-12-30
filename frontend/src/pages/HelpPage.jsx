import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const FAQS = [
  {
    q: "How do I create and assign a task?",
    a: "Click the '+ New Task' button next to the search bar on any page, fill in the title, priority, due date, and assignee, then save. It will appear immediately in Overview, My Tasks, and Reports.",
  },
  {
    q: "How do team messages in Inbox work?",
    a: "Open Inbox and switch to the 'Messages' tab. Pick a team on the left to chat exclusively with members of that team. Every new message also notifies teammates under the 'Notifications' tab.",
  },
  {
    q: "How do I add notes to my Calendar?",
    a: "Go to Calendar, choose Month, Week, or Day view, and hover over any date or horizontal bar to reveal the pen icon. Click it to write or edit a note for that day.",
  },
  {
    q: "How do I change my profile picture or theme?",
    a: "Click your avatar in the top-right corner (or open Settings), expand the 'Profile' section to upload or remove a photo, or expand 'Appearance & Preferences' to switch between dark and light themes.",
  },
  {
    q: "Can I export my analytics data?",
    a: "Yes! Open 'Reports & Analytics' and click 'Export CSV' in the top-right corner to download a spreadsheet of your current tasks, statuses, priorities, and due dates.",
  },
];

const GUIDES = [
  { title: "Workspace Basics", desc: "Learn how Overview, Projects, and My Tasks stay in sync.", tag: "Guide" },
  { title: "Teams & Permissions", desc: "Understand Member, Team Lead, and Admin roles.", tag: "Roles" },
  { title: "Calendar & Planning", desc: "Use Month, Week bars, and Day views to stay on schedule.", tag: "Tips" },
  { title: "Reports & CSV Export", desc: "Track completion rate, priorities, and weekly trends.", tag: "Analytics" },
];

export default function HelpPage() {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState(0);
  const [ticket, setTicket] = useState({ subject: "", message: "" });
  const [tickets, setTickets] = useState([]);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const activeToken = token || localStorage.getItem("token");
  const authHeaders = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};

  const loadTickets = async () => {
    try {
      const res = await axios.get(`${API}/support`, authHeaders);
      setTickets(Array.isArray(res.data) ? res.data : []);
    } catch {
      setTickets([]);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  const glassFieldStyle = {
    width: "100%",
    background: isLight ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.08)",
    border: isLight ? "1px solid rgba(255, 255, 255, 0.55)" : "1px solid rgba(255, 255, 255, 0.18)",
    color: "inherit",
    borderRadius: "10px",
    padding: "0.6rem 0.85rem",
    outline: "none",
    fontFamily: "inherit",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ticket.subject.trim() || !ticket.message.trim()) return;
    setSending(true);
    setStatusMsg({ type: "", text: "" });
    try {
      const res = await axios.post(
        `${API}/support`,
        { subject: ticket.subject.trim(), message: ticket.message.trim() },
        authHeaders
      );
      setTickets((prev) => [res.data, ...prev]);
      setTicket({ subject: "", message: "" });
      setStatusMsg({ type: "ok", text: "Bug report saved! Admins can now review it below." });
      setTimeout(() => setStatusMsg({ type: "", text: "" }), 3500);
    } catch (err) {
      setStatusMsg({ type: "error", text: err.response?.data?.message || "Could not submit ticket." });
    } finally {
      setSending(false);
    }
  };

  const toggleTicketStatus = async (t) => {
    const nextStatus = t.status === "resolved" ? "open" : "resolved";
    try {
      const res = await axios.patch(`${API}/support/${t._id}/status`, { status: nextStatus }, authHeaders);
      setTickets((prev) => prev.map((item) => (item._id === t._id ? res.data : item)));
    } catch (err) {
      setStatusMsg({ type: "error", text: err.response?.data?.message || "Could not update status." });
    }
  };

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem", maxWidth: 920 }}>
        {/* Header + System Status */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.65rem", fontWeight: 700 }}>Help &amp; Support</h1>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.86rem", color: "var(--text-muted)" }}>
              Find quick answers, guides, or submit a bug report straight to WorkLoom admins.
            </p>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.78rem",
              padding: "0.35rem 0.75rem",
              borderRadius: 999,
              background: "rgba(52, 211, 153, 0.16)",
              border: "1px solid rgba(52, 211, 153, 0.4)",
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399" }} />
            All systems operational
          </div>
        </div>

        <input
          style={glassFieldStyle}
          type="search"
          placeholder="Search help articles & FAQs..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {/* Quick Guides */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.9rem" }}>
          {GUIDES.map((g) => (
            <div key={g.title} className="glass-panel" style={{ padding: "1.1rem", display: "grid", gap: "0.4rem" }}>
              <span style={{ fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#fb923c" }}>
                {g.tag}
              </span>
              <div style={{ fontSize: "0.95rem", fontWeight: 700 }}>{g.title}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.4 }}>{g.desc}</div>
            </div>
          ))}
        </div>

        {/* Collapsible FAQs */}
        <div className="glass-panel" style={{ padding: "1.3rem", display: "grid", gap: "0.6rem" }}>
          <h2 style={{ margin: "0 0 0.3rem", fontSize: "1.05rem", fontWeight: 700 }}>Frequently Asked Questions</h2>
          {filteredFaqs.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)" }}>
              No matching articles found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredFaqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  style={{
                    borderBottom: idx < filteredFaqs.length - 1 ? "1px solid rgba(255,255,255,0.08)" : "none",
                    paddingBottom: "0.55rem",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      background: "transparent",
                      border: "none",
                      color: "inherit",
                      padding: "0.5rem 0",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                    }}
                  >
                    <span>{item.q}</span>
                    <span style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease", opacity: 0.75 }}>
                      ▾
                    </span>
                  </button>
                  {isOpen && (
                    <p style={{ margin: "0.15rem 0 0.45rem", fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Contact Support Form */}
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: "1.3rem", display: "grid", gap: "0.85rem" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700 }}>Contact Support</h2>
            <p style={{ margin: "0.15rem 0 0", fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Found a bug or have a feature idea? Your ticket is saved directly for Admins to review.
            </p>
          </div>
          <input
            style={glassFieldStyle}
            placeholder="Subject (e.g. Issue with team invites)"
            value={ticket.subject}
            onChange={(e) => setTicket((t) => ({ ...t, subject: e.target.value }))}
          />
          <textarea
            style={{ ...glassFieldStyle, resize: "vertical" }}
            rows={3}
            placeholder="Describe what happened or how we can help..."
            value={ticket.message}
            onChange={(e) => setTicket((t) => ({ ...t, message: e.target.value }))}
          />
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap" }}>
            <button type="submit" className="btn btn-coral" disabled={sending}>
              {sending ? "Sending..." : "Send Message"}
            </button>
            {statusMsg.text && (
              <span style={{ fontSize: "0.82rem", color: statusMsg.type === "error" ? "#fca5a5" : "#34d399" }}>
                {statusMsg.text}
              </span>
            )}
          </div>
        </form>

        {/* Submitted Tickets List (Admins see all, Members see their own) */}
        <div className="glass-panel" style={{ padding: "1.3rem", display: "grid", gap: "0.75rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700 }}>
              {user?.role === "admin" ? "All Support Tickets" : "Your Submitted Tickets"}
            </h2>
            <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
              {tickets.length} ticket{tickets.length === 1 ? "" : "s"}
            </span>
          </div>

          {tickets.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-muted)" }}>
              No support tickets submitted yet.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "0.65rem" }}>
              {tickets.map((t) => {
                const isResolved = t.status === "resolved";
                return (
                  <div
                    key={t._id}
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      display: "grid",
                      gap: "0.35rem",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                      <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>{t.subject}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span
                          style={{
                            fontSize: "0.68rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            padding: "0.15rem 0.55rem",
                            borderRadius: 999,
                            background: isResolved ? "rgba(52, 211, 153, 0.2)" : "rgba(251, 146, 60, 0.22)",
                            border: isResolved ? "1px solid rgba(52, 211, 153, 0.45)" : "1px solid rgba(251, 146, 60, 0.45)",
                            color: isResolved ? "#6ee7b7" : "#fdba74",
                          }}
                        >
                          {t.status}
                        </span>
                        {user?.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => toggleTicketStatus(t)}
                            style={{
                              fontSize: "0.72rem",
                              padding: "0.2rem 0.55rem",
                              borderRadius: 8,
                              border: "1px solid rgba(255,255,255,0.22)",
                              background: "rgba(255,255,255,0.08)",
                              color: "inherit",
                              cursor: "pointer",
                            }}
                          >
                            Mark {isResolved ? "Open" : "Resolved"}
                          </button>
                        )}
                      </div>
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.45 }}>
                      {t.message}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", opacity: 0.8 }}>
                      From {t.user?.name || "User"} ({t.user?.email || ""}) • {new Date(t.createdAt).toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}