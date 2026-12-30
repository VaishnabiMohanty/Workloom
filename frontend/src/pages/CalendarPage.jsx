import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";
import { isDemoUser } from "../data/demoData";

const DEMO_CAL_NOTES = {
  "2026-12-03": "Sprint planning with Ananya Roy & WorkLoom Core Team",
  "2026-12-08": "UI/UX review: Silk glassmorphism sidebar & dark/light contrast",
  "2026-12-12": "Backend milestone: MongoDB indexes & SupportTicket model merged",
  "2026-12-17": "Design sync with Aarav Patel on Kanban & Reports donut charts",
  "2026-12-22": "QA testing for dark/light mode contrast across all pages",
  "2026-12-25": "Freeze v2.0 backend routes on Render",
  "2026-12-27": "Review upcoming deadlines & overdue items in Reports & Analytics",
  "2026-12-28": "UI polish sync: avatar header & dropdown glass styling",
  "2026-12-29": "Final smoke tests for Inbox team-only channels & auth",
  "2026-12-30": "Sprint Demo & Release Review: check Kanban deadlines and CSV export",
  "2026-12-31": "Deploy WorkLoom v2.0 to Vercel & Render + tag release",
  "2027-01-01": "New Year buffer — monitor production logs & uptime",
  "2027-01-02": "Kickoff planning for Mobile Companion App (Flutter)",
};

const pad = (n) => String(n).padStart(2, "0");
const toKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const getShortLabel = (text) => {
  if (!text) return "";
  const firstPart = text.split(/[:—–\-]/)[0].trim();
  const words = firstPart.split(/\s+/);
  return words.slice(0, 2).join(" ");
};

function PenIcon({ size = 13 }) {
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
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

export default function CalendarPage() {
  const { user } = useAuth();
  const isDemo = isDemoUser(user);
  const storageKey = `workloom_cal_notes_${user?.email || "guest"}`;

  const [view, setView] = useState("month");
  const [notes, setNotes] = useState({});
  const [editingKey, setEditingKey] = useState(null);
  const [draftText, setDraftText] = useState("");
  const [hoveredKey, setHoveredKey] = useState(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (isDemo && Object.keys(saved).length === 0) {
        setNotes(DEMO_CAL_NOTES);
        localStorage.setItem(storageKey, JSON.stringify(DEMO_CAL_NOTES));
      } else {
        setNotes(saved);
      }
    } catch {
      setNotes(isDemo ? DEMO_CAL_NOTES : {});
    }
  }, [storageKey, isDemo]);

  const openEditor = (key) => {
    setEditingKey(key);
    setDraftText(notes[key] || "");
  };

  const saveNote = () => {
    if (!editingKey) return;
    const next = { ...notes };
    if (draftText.trim()) {
      next[editingKey] = draftText.trim();
    } else {
      delete next[editingKey];
    }
    setNotes(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    setEditingKey(null);
  };

  const today = new Date(2026, 11, 30);
  const todayKey = toKey(today);
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = new Date(year, month, 1).getDay();

  const weekDays = Array.from({ length: 7 }, (_, i) => new Date(2026, 11, 27 + i));
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.9rem", fontWeight: 800 }}>December 2026</h1>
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
            {["month", "week", "day"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                style={{
                  border: "none",
                  borderRadius: 999,
                  padding: "0.4rem 0.95rem",
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  textTransform: "capitalize",
                  cursor: "pointer",
                  background: view === v ? "rgba(255,255,255,0.25)" : "transparent",
                  color: "inherit",
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* MONTH VIEW */}
        {view === "month" && (
          <div className="glass-panel" style={{ padding: "1.1rem", display: "grid", gap: "0.65rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0.55rem", textAlign: "center", fontSize: "0.8rem", fontWeight: 700, opacity: 0.85 }}>
              {weekdays.map((d) => <div key={d}>{d}</div>)}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0.55rem" }}>
              {Array.from({ length: firstDayOffset }).map((_, i) => <div key={`empty-${i}`} />)}

              {Array.from({ length: daysInMonth }, (_, i) => {
                const dayNum = i + 1;
                const key = `${year}-${pad(month + 1)}-${pad(dayNum)}`;
                const isToday = key === todayKey;
                const isHovered = hoveredKey === key;
                const note = notes[key];

                return (
                  <div
                    key={key}
                    onClick={() => openEditor(key)}
                    onMouseEnter={() => setHoveredKey(key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    title={note ? note : "Click to add a note"}
                    style={{
                      minHeight: 84,
                      padding: "0.55rem 0.65rem",
                      borderRadius: 12,
                      cursor: "pointer",
                      background: isToday
                        ? "rgba(255, 138, 101, 0.22)"
                        : isHovered
                        ? "rgba(255,255,255,0.1)"
                        : "rgba(255,255,255,0.05)",
                      border: isToday
                        ? "1px solid rgba(255, 138, 101, 0.65)"
                        : isHovered
                        ? "1px solid rgba(255,255,255,0.28)"
                        : "1px solid rgba(255,255,255,0.09)",
                      transition: "background 0.15s ease, border-color 0.15s ease",
                      display: "grid",
                      alignContent: "start",
                      gap: "0.45rem",
                      position: "relative",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <strong style={{ fontSize: "0.84rem" }}>{dayNum}</strong>
                        {isToday && (
                          <span style={{ fontSize: "0.62rem", fontWeight: 700, padding: "0.08rem 0.4rem", borderRadius: 999, background: "rgba(255,138,101,0.35)" }}>
                            Today
                          </span>
                        )}
                      </div>

                      <span
                        aria-hidden="true"
                        style={{
                          display: "grid",
                          placeItems: "center",
                          opacity: isHovered ? 0.95 : 0,
                          transform: isHovered ? "scale(1)" : "scale(0.85)",
                          transition: "opacity 0.15s ease, transform 0.15s ease",
                          color: isToday ? "#ffd0bf" : "rgba(255,255,255,0.85)",
                        }}
                      >
                        <PenIcon size={13} />
                      </span>
                    </div>

                    {note && (
                      <div
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          lineHeight: 1.25,
                          padding: "0.28rem 0.5rem",
                          borderRadius: 8,
                          background: isToday ? "rgba(255, 138, 101, 0.28)" : "rgba(168,85,247,0.3)",
                          border: isToday ? "1px solid rgba(255, 138, 101, 0.45)" : "1px solid rgba(168,85,247,0.45)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {getShortLabel(note)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* WEEK VIEW */}
        {view === "week" && (
          <div className="glass-panel" style={{ padding: "1.25rem", display: "grid", gap: "0.7rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>This Week (27 Dec – 2 Jan)</strong>
              <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>Click any bar to edit note</span>
            </div>

            {weekDays.map((dt) => {
              const key = toKey(dt);
              const isToday = key === todayKey;
              const isHovered = hoveredKey === key;
              const note = notes[key];
              return (
                <div
                  key={key}
                  onClick={() => openEditor(key)}
                  onMouseEnter={() => setHoveredKey(key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  title={note ? note : "Click to add a note"}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1.25rem",
                    padding: "0.85rem 1.1rem",
                    borderRadius: 12,
                    cursor: "pointer",
                    background: isToday
                      ? "rgba(255, 138, 101, 0.2)"
                      : isHovered
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(255,255,255,0.05)",
                    border: isToday
                      ? "1px solid rgba(255, 138, 101, 0.65)"
                      : isHovered
                      ? "1px solid rgba(255,255,255,0.28)"
                      : "1px solid rgba(255,255,255,0.09)",
                    transition: "background 0.15s ease, border-color 0.15s ease",
                  }}
                >
                  <strong style={{ fontSize: "1.2rem", width: 28 }}>{dt.getDate()}</strong>
                  <div style={{ width: 90 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.86rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      {weekdays[dt.getDay()]}
                      {isToday && (
                        <span style={{ fontSize: "0.62rem", padding: "0.08rem 0.4rem", borderRadius: 999, background: "rgba(255,138,101,0.35)" }}>
                          Today
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                      {dt.toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
                    </div>
                  </div>
                  <div style={{ fontSize: "0.86rem", opacity: note ? 0.95 : 0.6, flex: 1 }}>
                    {note || (isToday ? "No notes yet — click to plan today" : "No notes")}
                  </div>
                  <span
                    aria-hidden="true"
                    style={{
                      display: "grid",
                      placeItems: "center",
                      opacity: isHovered ? 0.95 : 0,
                      transition: "opacity 0.15s ease",
                    }}
                  >
                    <PenIcon size={15} />
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* DAY VIEW */}
        {view === "day" && (
          <div className="glass-panel" style={{ padding: "1.6rem", borderTop: "3px solid rgba(255,138,101,0.7)", display: "grid", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  <span style={{ padding: "0.1rem 0.5rem", borderRadius: 999, background: "rgba(255,138,101,0.28)", color: "#fff", fontWeight: 700, fontSize: "0.68rem" }}>
                    TODAY
                  </span>
                  <span>Wednesday</span>
                </div>
                <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.75rem", fontWeight: 800 }}>30 December 2026</h2>
              </div>

              <button
                type="button"
                className="btn btn-coral"
                onClick={() => openEditor(todayKey)}
                style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
              >
                <PenIcon size={14} />
                {notes[todayKey] ? "Edit Today's Note" : "Add Today's Note"}
              </button>
            </div>

            <div
              onClick={() => openEditor(todayKey)}
              style={{
                padding: "1.5rem",
                borderRadius: 14,
                cursor: "pointer",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontSize: "0.95rem",
                lineHeight: 1.5,
              }}
            >
              {notes[todayKey] || "Nothing pinned for today yet. Click here or the button above to jot down your priorities."}
            </div>
          </div>
        )}

        {/* Quick Edit Modal */}
        {editingKey && (
          <div
            onClick={() => setEditingKey(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(4px)",
              display: "grid",
              placeItems: "center",
              zIndex: 1000,
              padding: "1rem",
            }}
          >
            <div
              className="glass-panel"
              onClick={(e) => e.stopPropagation()}
              style={{ width: "100%", maxWidth: 420, padding: "1.35rem", display: "grid", gap: "0.9rem" }}
            >
              <strong style={{ fontSize: "1rem" }}>Note for {editingKey}</strong>
              <textarea
                className="input"
                rows={4}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder="Write a meeting, sprint deadline, or reminder..."
                style={{ resize: "vertical" }}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setEditingKey(null)}
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "inherit",
                    borderRadius: 999,
                    padding: "0.45rem 1rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button type="button" className="btn btn-coral" onClick={saveNote}>
                  Save Note
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}