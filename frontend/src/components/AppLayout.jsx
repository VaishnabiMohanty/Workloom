import { useEffect, useState } from "react";
import axios from "axios";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { socket } from "../lib/socket";
import RotatingText from "./RotatingText";
import { isDemoUser } from "../data/demoData";

const PILLARS = ["Minimal", "Productive", "Modern", "Collaborative"];

function BellIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function NavIcon({ name }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  switch (name) {
    case "Overview":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "My Tasks":
      return (
        <svg {...props}>
          <path d="m9 11 3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      );
    case "Teams":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "Projects":
      return (
        <svg {...props}>
          <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
        </svg>
      );
    case "Calendar":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "Inbox":
      return (
        <svg {...props}>
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </svg>
      );
    case "Reports & Analytics":
      return (
        <svg {...props}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "Members":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="8.5" cy="7" r="4" />
          <line x1="20" y1="8" x2="20" y2="14" />
          <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
      );
    case "Settings":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 .99-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
  }
}

const NAV_SECTIONS = [
  {
    title: "WORKSPACE",
    items: [
      { label: "Overview", to: "/" },
      { label: "My Tasks", to: "/my-tasks" },
      { label: "Teams", to: "/teams" },
      { label: "Projects", to: "/projects" },
      { label: "Calendar", to: "/calendar" },
      { label: "Inbox", to: "/inbox" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Reports & Analytics", to: "/reports" },
      { label: "Members", to: "/members", roles: ["admin", "team_lead"] },
      { label: "Settings", to: "/settings" },
    ],
  },
  {
    title: "SUPPORT",
    items: [{ label: "Help & Support", to: "/help" }],
  },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const isDemo = isDemoUser(user);
  const avatarKey = !isDemo && (user?._id || user?.id || user?.email)
    ? `workloom_avatar_${user._id || user.id || user.email}`
    : null;
  const readAvatar = () => {
    if (isDemo) return "";
    if (user?.avatar) return user.avatar;
    return avatarKey ? localStorage.getItem(avatarKey) || "" : "";
  };

  const [avatar, setAvatar] = useState(readAvatar);
  const [hasUnread, setHasUnread] = useState(() => localStorage.getItem("workloom_unread_inbox") === "1");
  const isLight = theme === "light";

  useEffect(() => {
    setAvatar(readAvatar());
    const syncAvatar = () => setAvatar(readAvatar());
    const syncUnread = () => setHasUnread(localStorage.getItem("workloom_unread_inbox") === "1");
    window.addEventListener("workloom-avatar-updated", syncAvatar);
    window.addEventListener("workloom-unread-updated", syncUnread);
    window.addEventListener("storage", syncAvatar);
    window.addEventListener("storage", syncUnread);
    return () => {
      window.removeEventListener("workloom-avatar-updated", syncAvatar);
      window.removeEventListener("workloom-unread-updated", syncUnread);
      window.removeEventListener("storage", syncAvatar);
      window.removeEventListener("storage", syncUnread);
    };
  }, [avatarKey, user?.avatar, isDemo]);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const activeTok = localStorage.getItem("token");

  const checkUnreadNotifications = async () => {
    if (isDemo || !activeTok) return;
    try {
      const res = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${activeTok}` },
      });
      const unread = (res.data?.unreadCount || 0) > 0;
      localStorage.setItem("workloom_unread_inbox", unread ? "1" : "0");
      setHasUnread(unread);
    } catch {
      // ignore transient network errors
    }
  };

  // Poll backend notifications so red dot works across tabs & refreshes
  useEffect(() => {
    if (isDemo || !activeTok) return;
    checkUnreadNotifications();
    const timer = setInterval(checkUnreadNotifications, 10000);
    return () => clearInterval(timer);
  }, [isDemo, activeTok]);

  // Clear unread dot in DB + UI automatically when visiting /inbox
  useEffect(() => {
    if (location.pathname === "/inbox") {
      localStorage.setItem("workloom_unread_inbox", "0");
      setHasUnread(false);
      if (!isDemo && activeTok) {
        axios.patch(`${API_URL}/notifications/read-all`, {}, {
          headers: { Authorization: `Bearer ${activeTok}` },
        }).catch(() => {});
      }
    }
  }, [location.pathname, isDemo, activeTok]);

  // Show red dot when a new message arrives while NOT on /inbox
  useEffect(() => {
    const onNewMessage = (msg) => {
      const senderId = msg?.sender?._id || msg?.sender;
      const isFromMe = senderId && user?._id && senderId.toString() === user._id.toString();
      if (!isFromMe && location.pathname !== "/inbox") {
        localStorage.setItem("workloom_unread_inbox", "1");
        setHasUnread(true);
      }
    };
    socket.on("receive_message", onNewMessage);
    return () => {
      socket.off("receive_message", onNewMessage);
    };
  }, [location.pathname, user]);

  const initials = (user?.name || "U").slice(0, 2).toUpperCase();

  const openInbox = () => {
    localStorage.setItem("workloom_unread_inbox", "0");
    setHasUnread(false);
    navigate("/inbox");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", position: "relative" }}>
      <aside
        className="glass-panel"
        style={{
          width: collapsed ? 76 : 256,
          transition: "width 0.2s ease",
          borderRadius: 0,
          borderTop: "none",
          borderBottom: "none",
          borderLeft: "none",
          padding: "1.1rem 0.75rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          height: "100vh",
          zIndex: 30,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "space-between", gap: "0.4rem", padding: "0 0.35rem 1.25rem" }}>
            {!collapsed && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", minWidth: 0, flexWrap: "nowrap" }}>
                <span style={{ fontSize: "1.15rem", fontWeight: 800, letterSpacing: "-0.02em" }}>WorkLoom</span>
                <RotatingText
                  texts={PILLARS}
                  effect="slide"
                  direction="up"
                  highlight
                  highlightColor={isLight ? "#7c3aed" : "#a855f7"}
                  staggerFrom="last"
                  staggerDuration={0.025}
                  rotationInterval={2200}
                  splitBy="characters"
                  blur={0}
                  auto
                  loop
                  pauseOnHover={false}
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    borderRadius: "0.35em",
                    padding: "0.18em 0.48em",
                    lineHeight: 1.1,
                  }}
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "inherit",
                borderRadius: 8,
                padding: "0.3rem 0.5rem",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {collapsed ? "»" : "«"}
            </button>
          </div>

          <nav style={{ display: "grid", gap: "1.1rem" }}>
            {NAV_SECTIONS.map((section) => {
              const visibleItems = section.items.filter(
                (item) => !item.roles || item.roles.includes(user?.role)
              );
              if (!visibleItems.length) return null;
              return (
                <div key={section.title} style={{ display: "grid", gap: "0.25rem" }}>
                  {!collapsed && (
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--text-muted)", padding: "0 0.65rem 0.2rem" }}>
                      {section.title}
                    </div>
                  )}
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/"}
                      title={collapsed ? item.label : undefined}
                      style={({ isActive }) => ({
                        display: "flex",
                        alignItems: "center",
                        justifyContent: collapsed ? "center" : "flex-start",
                        gap: "0.65rem",
                        padding: collapsed ? "0.6rem" : "0.52rem 0.7rem",
                        borderRadius: 10,
                        fontSize: "0.86rem",
                        fontWeight: isActive ? 600 : 500,
                        color: "inherit",
                        textDecoration: "none",
                        background: isActive
                          ? isLight ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.14)"
                          : "transparent",
                        border: isActive
                          ? "1px solid rgba(255,255,255,0.22)"
                          : "1px solid transparent",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      })}
                    >
                      <NavIcon name={item.label} />
                      {!collapsed && <span>{item.label}</span>}
                    </NavLink>
                  ))}
                </div>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={logout}
          title={collapsed ? "Logout" : undefined}
          className="btn"
          style={{ width: "100%", fontSize: "0.82rem", background: "rgba(239,68,68,0.18)", border: "1px solid rgba(248,113,113,0.4)", color: "#fecaca" }}
        >
          {collapsed ? "⏻" : "Logout"}
        </button>
      </aside>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: "0.85rem",
            padding: "0.75rem 1.5rem",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(14px)",
            position: "sticky",
            top: 0,
            zIndex: 20,
          }}
        >
          {/* Bell button right next to Profile with unread red dot */}
          <button
            type="button"
            onClick={openInbox}
            aria-label={hasUnread ? "Unread messages in Inbox" : "Inbox notifications"}
            title={hasUnread ? "New unread message — open Inbox" : "Notifications"}
            style={{
              position: "relative",
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
              color: "inherit",
              cursor: "pointer",
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
            }}
          >
            <BellIcon size={18} />
            {hasUnread && (
              <span
                aria-label="Unread notification dot"
                style={{
                  position: "absolute",
                  top: 6,
                  right: 7,
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: "#ef4444",
                  border: "2px solid rgba(24, 15, 45, 0.9)",
                  boxShadow: "0 0 8px rgba(239, 68, 68, 0.85)",
                }}
              />
            )}
          </button>

          {/* Profile button (Avatar before Name) */}
          <button
            type="button"
            onClick={() => navigate("/settings")}
            title="Open Profile Settings"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.65rem",
              background: "transparent",
              border: "none",
              color: "inherit",
              cursor: "pointer",
              padding: "0.15rem 0.25rem",
              borderRadius: 999,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                overflow: "hidden",
                display: "grid",
                placeItems: "center",
                fontSize: "0.8rem",
                fontWeight: 700,
                background: "linear-gradient(135deg, rgba(168,85,247,0.65), rgba(255,138,101,0.7))",
                border: "2px solid rgba(255,255,255,0.3)",
                flexShrink: 0,
              }}
            >
              {avatar ? (
                <img src={avatar} alt={user?.name || "Profile"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                initials
              )}
            </div>
            <div style={{ fontSize: "0.84rem", textAlign: "left", lineHeight: 1.2 }}>
              <div style={{ fontWeight: 600 }}>{user?.name}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "capitalize" }}>
                {user?.role?.replace("_", " ")}
              </div>
            </div>
          </button>
        </header>

        <main style={{ flex: 1, padding: "1.5rem" }}>{children}</main>
      </div>
    </div>
  );
}