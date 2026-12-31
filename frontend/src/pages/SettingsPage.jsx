import { useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import AppLayout from "../components/AppLayout";
import { isDemoUser } from "../data/demoData";

function ChevronIcon({ open }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        transition: "transform 0.2s ease",
        flexShrink: 0,
        opacity: 0.85,
      }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function SettingsPage() {
  const { user, token, setUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const fileInputRef = useRef(null);

  // Collapsible section state (all collapsed by default — click arrow to open)
  const [openSections, setOpenSections] = useState({
    profile: false,
    preferences: false,
    region: false,
    security: false,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isDemo = isDemoUser(user);
  const profileKey = !isDemo && (user?._id || user?.id || user?.email)
    ? `workloom_profile_${user._id || user.id || user.email}`
    : null;
  const savedProfile = (() => {
    try {
      return profileKey ? JSON.parse(localStorage.getItem(profileKey) || "{}") : {};
    } catch {
      return {};
    }
  })();

  // Profile state
  const [name, setName] = useState(savedProfile.name || user?.name || "");
  const [email, setEmail] = useState(savedProfile.email || user?.email || "");
  const [phone, setPhone] = useState(savedProfile.phone || "");
  const [dob, setDob] = useState(savedProfile.dob || "");
  const [gender, setGender] = useState(savedProfile.gender || "");
  const [pronouns, setPronouns] = useState(savedProfile.pronouns || "");
  const [jobTitle, setJobTitle] = useState(savedProfile.jobTitle || "");
  const [department, setDepartment] = useState(savedProfile.department || "");
  const [location, setLocation] = useState(savedProfile.location || "");
  const [bio, setBio] = useState(savedProfile.bio || "");
  const avatarKey = !isDemo && (user?._id || user?.email) ? `workloom_avatar_${user._id || user.email}` : null;
  const [avatar, setAvatar] = useState(() => (avatarKey ? localStorage.getItem(avatarKey) || "" : ""));
  const [profileMsg, setProfileMsg] = useState("");

  // Preferences state
  const [prefs, setPrefs] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("workloom_prefs")) || {
          emailAlerts: true,
          taskMentions: true,
          weeklyDigest: false,
          startPage: "/overview",
          timezone: "Asia/Kolkata",
          dateFormat: "DD/MM/YYYY",
          language: "English",
          weekStart: "Monday",
        }
      );
    } catch {
      return {
        emailAlerts: true,
        taskMentions: true,
        weeklyDigest: false,
        startPage: "/overview",
        timezone: "Asia/Kolkata",
        dateFormat: "DD/MM/YYYY",
        language: "English",
        weekStart: "Monday",
      };
    }
  });
  const [prefMsg, setPrefMsg] = useState("");

  // Password state
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [pwdMsg, setPwdMsg] = useState({ type: "", text: "" });

  const initials = (name || user?.name || "U").slice(0, 2).toUpperCase();

  const notifyAvatarUpdate = () => {
    window.dispatchEvent(new Event("workloom-avatar-updated"));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileMsg("Please select a valid image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileMsg("Image must be smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setAvatar(dataUrl);
      if (avatarKey) localStorage.setItem(avatarKey, dataUrl);
      if (avatarKey) localStorage.removeItem(avatarKey);
    localStorage.removeItem("workloom_avatar");
      window.dispatchEvent(new Event("workloom-avatar-updated"));
      setProfileMsg("Profile picture updated!");
      setTimeout(() => setProfileMsg(""), 2500);
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    setAvatar("");
    if (avatarKey) localStorage.removeItem(avatarKey);
    localStorage.removeItem("workloom_avatar");
    window.dispatchEvent(new Event("workloom-avatar-updated"));
    if (fileInputRef.current) fileInputRef.current.value = "";
    setProfileMsg("Profile picture removed.");
    setTimeout(() => setProfileMsg(""), 2000);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const cleanName = name.trim() || user?.name || "";
    const payload = {
      name: cleanName,
      email: email.trim(),
      phone: phone.trim(),
      dob,
      gender,
      pronouns: pronouns.trim(),
      jobTitle: jobTitle.trim(),
      department: department.trim(),
      location: location.trim(),
      bio: bio.trim(),
    };
    if (profileKey) localStorage.setItem(profileKey, JSON.stringify(payload));

    // Immediately update AuthContext + localStorage so top-right corner updates right away
    const updatedUser = { ...user, name: cleanName, ...(avatar ? { avatar } : {}) };
    if (typeof setUser === "function") setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    window.dispatchEvent(new Event("workloom-avatar-updated"));

    if (!isDemo) {
      try {
        const activeToken = token || localStorage.getItem("token");
        const res = await axios.patch(
          `${API}/auth/me`,
          { name: cleanName, avatar },
          activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {}
        );
        if (res.data?.user) {
          if (typeof setUser === "function") setUser(res.data.user);
          localStorage.setItem("user", JSON.stringify(res.data.user));
        }
      } catch (err) {
        console.error("Failed to save profile to server:", err);
      }
    }

    setProfileMsg("Profile details saved!");
    setTimeout(() => setProfileMsg(""), 2500);
  };

  const togglePref = (key) => {
    setPrefs((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem("workloom_prefs", JSON.stringify(updated));
      return updated;
    });
    setPrefMsg("Preferences updated.");
    setTimeout(() => setPrefMsg(""), 2000);
  };

  const updatePrefValue = (key, value) => {
    setPrefs((prev) => {
      const updated = { ...prev, [key]: value };
      localStorage.setItem("workloom_prefs", JSON.stringify(updated));
      return updated;
    });
    setPrefMsg("Preferences updated.");
    setTimeout(() => setPrefMsg(""), 2000);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!passwords.current || !passwords.next) {
      setPwdMsg({ type: "error", text: "Please fill in your current and new password." });
      return;
    }
    if (passwords.next.length < 6) {
      setPwdMsg({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPwdMsg({ type: "error", text: "New passwords do not match." });
      return;
    }
    setPasswords({ current: "", next: "", confirm: "" });
    setPwdMsg({ type: "ok", text: "Password updated (connect /api/auth/change-password to persist on server)." });
    setTimeout(() => setPwdMsg({ type: "", text: "" }), 3500);
  };

  const headerBtnStyle = {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    background: "transparent",
    border: "none",
    color: "inherit",
    padding: 0,
    cursor: "pointer",
    textAlign: "left",
  };

  const rowStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
    padding: "0.75rem 0",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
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
  };

  const glassSelectStyle = {
    ...glassFieldStyle,
    width: "auto",
    minWidth: 160,
    cursor: "pointer",
  };

  const optionStyle = {
    backgroundColor: isLight ? "#efe9ff" : "#1c1233",
    color: isLight ? "#1e1b4b" : "#f5f3ff",
  };

  const switchStyle = (on) => ({
    width: 44,
    height: 24,
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.22)",
    background: on ? "linear-gradient(90deg, #a855f7, #ff8a65)" : "rgba(255,255,255,0.12)",
    position: "relative",
    cursor: "pointer",
    transition: "all 0.2s ease",
    flexShrink: 0,
  });

  const knobStyle = (on) => ({
    position: "absolute",
    top: 2,
    left: on ? 22 : 2,
    width: 18,
    height: 18,
    borderRadius: "50%",
    background: "#ffffff",
    transition: "left 0.2s ease",
  });

  return (
    <AppLayout>
      <div style={{ display: "grid", gap: "1rem", maxWidth: 840 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.65rem", fontWeight: 700 }}>Settings</h1>
          <p style={{ margin: "0.2rem 0 0", fontSize: "0.86rem", color: "var(--text-muted)" }}>
            Click any section below to expand and manage your settings.
          </p>
        </div>

        {/* 1. PROFILE (Collapsible) */}
        <div className="glass-panel" style={{ padding: "1.25rem 1.4rem" }}>
          <button
            type="button"
            onClick={() => toggleSection("profile")}
            style={headerBtnStyle}
            aria-expanded={openSections.profile}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "1.05rem",
                  fontWeight: 800,
                  overflow: "hidden",
                  background: "linear-gradient(135deg, rgba(168,85,247,0.65), rgba(255,138,101,0.7))",
                  border: "2px solid rgba(255,255,255,0.35)",
                  flexShrink: 0,
                }}
              >
                {avatar ? (
                  <img src={avatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  initials
                )}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                  <span style={{ fontSize: "1.08rem", fontWeight: 700 }}>{name || "User"}</span>
                  <span
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      padding: "0.14rem 0.5rem",
                      borderRadius: 999,
                      background: "rgba(168,85,247,0.28)",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  >
                    {user?.role || "member"}
                  </span>
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
                  {email} • Profile &amp; personal details
                </div>
              </div>
            </div>
            <ChevronIcon open={openSections.profile} />
          </button>

          {openSections.profile && (
            <form
              onSubmit={handleSaveProfile}
              style={{
                display: "grid",
                gap: "1rem",
                marginTop: "1.15rem",
                paddingTop: "1.15rem",
                borderTop: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexWrap: "wrap" }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{ display: "none" }}
                />
                <button
                  type="button"
                  className="btn"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    background: isLight ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.22)",
                    color: "inherit",
                    fontSize: "0.8rem",
                  }}
                >
                  {avatar ? "Change Photo" : "Upload Photo"}
                </button>
                {avatar && (
                  <button
                    type="button"
                    className="btn"
                    onClick={removeAvatar}
                    style={{
                      background: "rgba(239, 68, 68, 0.18)",
                      border: "1px solid rgba(248, 113, 113, 0.4)",
                      color: "#fecaca",
                      fontSize: "0.8rem",
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.9rem" }}>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Full Name</span>
                  <input style={glassFieldStyle} value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Email</span>
                  <input style={glassFieldStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Date of Birth</span>
                  <input style={glassFieldStyle} type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Gender</span>
                  <select style={{ ...glassFieldStyle, cursor: "pointer" }} value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="" style={optionStyle}>Select gender</option>
                    <option value="female" style={optionStyle}>Female</option>
                    <option value="male" style={optionStyle}>Male</option>
                    <option value="non_binary" style={optionStyle}>Non-binary</option>
                    <option value="prefer_not_to_say" style={optionStyle}>Prefer not to say</option>
                  </select>
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Phone Number</span>
                  <input style={glassFieldStyle} type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Pronouns</span>
                  <input style={glassFieldStyle} placeholder="e.g. she/her, he/him, they/them" value={pronouns} onChange={(e) => setPronouns(e.target.value)} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Job Title / Role</span>
                  <input style={glassFieldStyle} placeholder="e.g. Full-Stack Developer" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>Department / Team</span>
                  <input style={glassFieldStyle} placeholder="e.g. Engineering" value={department} onChange={(e) => setDepartment(e.target.value)} />
                </label>
                <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem", gridColumn: "1 / -1" }}>
                  <span style={{ color: "var(--text-muted)" }}>Location</span>
                  <input style={glassFieldStyle} placeholder="City, Country" value={location} onChange={(e) => setLocation(e.target.value)} />
                </label>
              </div>

              <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Bio / About</span>
                <textarea
                  rows={2}
                  placeholder="Write a short note about what you're working on..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  style={{ ...glassFieldStyle, resize: "vertical", fontFamily: "inherit", fontSize: "0.86rem" }}
                />
              </label>

              <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                <button type="submit" className="btn btn-coral">Save Changes</button>
                {profileMsg && <span style={{ fontSize: "0.82rem", color: "#34d399" }}>{profileMsg}</span>}
              </div>
            </form>
          )}
        </div>

        {/* 2. APPEARANCE & PREFERENCES (Collapsible) */}
        <div className="glass-panel" style={{ padding: "1.25rem 1.4rem" }}>
          <button
            type="button"
            onClick={() => toggleSection("preferences")}
            style={headerBtnStyle}
            aria-expanded={openSections.preferences}
          >
            <div>
              <div style={{ fontSize: "1.02rem", fontWeight: 700 }}>Appearance &amp; Preferences</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
                Theme mode, notifications, and default landing page
              </div>
            </div>
            <ChevronIcon open={openSections.preferences} />
          </button>

          {openSections.preferences && (
            <div style={{ marginTop: "1rem", paddingTop: "0.5rem", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
              {prefMsg && <div style={{ fontSize: "0.78rem", color: "#34d399", marginBottom: "0.4rem" }}>{prefMsg}</div>}

              <div style={rowStyle}>
                <div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Theme Mode</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Current theme: {theme}</div>
                </div>
                <button type="button" onClick={toggleTheme} style={switchStyle(!isLight)} aria-label="Toggle theme">
                  <span style={knobStyle(!isLight)} />
                </button>
              </div>

              <div style={rowStyle}>
                <div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Task Assignment Alerts</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Notify in Inbox when a teammate assigns you a task.</div>
                </div>
                <button type="button" onClick={() => togglePref("emailAlerts")} style={switchStyle(prefs.emailAlerts)}>
                  <span style={knobStyle(prefs.emailAlerts)} />
                </button>
              </div>

              <div style={rowStyle}>
                <div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Team Message Notifications</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Show unread alerts for new messages in your team channels.</div>
                </div>
                <button type="button" onClick={() => togglePref("taskMentions")} style={switchStyle(prefs.taskMentions)}>
                  <span style={knobStyle(prefs.taskMentions)} />
                </button>
              </div>

              <div style={rowStyle}>
                <div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Weekly Progress Digest</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Receive a summary of completed and overdue tasks each week.</div>
                </div>
                <button type="button" onClick={() => togglePref("weeklyDigest")} style={switchStyle(prefs.weeklyDigest)}>
                  <span style={knobStyle(prefs.weeklyDigest)} />
                </button>
              </div>

              <div style={{ ...rowStyle, borderBottom: "none", paddingBottom: 0 }}>
                <div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Default Landing Page</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Choose which page opens first after login.</div>
                </div>
                <select
                  aria-label="Default Landing Page"
                  value={prefs.startPage}
                  onChange={(e) => updatePrefValue("startPage", e.target.value)}
                  style={glassSelectStyle}
                >
                  <option value="/overview" style={optionStyle}>Overview</option>
                  <option value="/my-tasks" style={optionStyle}>My Tasks</option>
                  <option value="/teams" style={optionStyle}>Teams</option>
                  <option value="/calendar" style={optionStyle}>Calendar</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* 3. REGION & WORKSPACE (Collapsible) */}
        <div className="glass-panel" style={{ padding: "1.25rem 1.4rem" }}>
          <button
            type="button"
            onClick={() => toggleSection("region")}
            style={headerBtnStyle}
            aria-expanded={openSections.region}
          >
            <div>
              <div style={{ fontSize: "1.02rem", fontWeight: 700 }}>Region &amp; Workspace</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
                Timezone, date format, and week start day
              </div>
            </div>
            <ChevronIcon open={openSections.region} />
          </button>

          {openSections.region && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "0.9rem",
                marginTop: "1.1rem",
                paddingTop: "1.1rem",
                borderTop: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Timezone</span>
                <select style={{ ...glassFieldStyle, cursor: "pointer" }} value={prefs.timezone} onChange={(e) => updatePrefValue("timezone", e.target.value)}>
                  <option value="Asia/Kolkata" style={optionStyle}>Asia/Kolkata (IST)</option>
                  <option value="UTC" style={optionStyle}>UTC</option>
                  <option value="America/New_York" style={optionStyle}>America/New York (EST)</option>
                  <option value="Europe/London" style={optionStyle}>Europe/London (GMT)</option>
                </select>
              </label>
              <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Date Format</span>
                <select style={{ ...glassFieldStyle, cursor: "pointer" }} value={prefs.dateFormat} onChange={(e) => updatePrefValue("dateFormat", e.target.value)}>
                  <option value="DD/MM/YYYY" style={optionStyle}>DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY" style={optionStyle}>MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD" style={optionStyle}>YYYY-MM-DD</option>
                </select>
              </label>
              <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.82rem" }}>
                <span style={{ color: "var(--text-muted)" }}>Week Starts On</span>
                <select style={{ ...glassFieldStyle, cursor: "pointer" }} value={prefs.weekStart} onChange={(e) => updatePrefValue("weekStart", e.target.value)}>
                  <option value="Monday" style={optionStyle}>Monday</option>
                  <option value="Sunday" style={optionStyle}>Sunday</option>
                </select>
              </label>
            </div>
          )}
        </div>

        {/* 4. SECURITY (Collapsible) */}
        <div className="glass-panel" style={{ padding: "1.25rem 1.4rem" }}>
          <button
            type="button"
            onClick={() => toggleSection("security")}
            style={headerBtnStyle}
            aria-expanded={openSections.security}
          >
            <div>
              <div style={{ fontSize: "1.02rem", fontWeight: 700 }}>Security</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
                Change password and account protection
              </div>
            </div>
            <ChevronIcon open={openSections.security} />
          </button>

          {openSections.security && (
            <form
              onSubmit={handlePasswordChange}
              style={{
                display: "grid",
                gap: "0.9rem",
                marginTop: "1.1rem",
                paddingTop: "1.1rem",
                borderTop: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "0.8rem" }}>
                <input
                  style={glassFieldStyle}
                  type="password"
                  placeholder="Current password"
                  value={passwords.current}
                  onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                />
                <input
                  style={glassFieldStyle}
                  type="password"
                  placeholder="New password"
                  value={passwords.next}
                  onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
                />
                <input
                  style={glassFieldStyle}
                  type="password"
                  placeholder="Confirm new password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap" }}>
                <button type="submit" className="btn" style={{ background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.22)" }}>
                  Update Password
                </button>
                {pwdMsg.text && (
                  <span style={{ fontSize: "0.8rem", color: pwdMsg.type === "error" ? "#fca5a5" : "#34d399" }}>
                    {pwdMsg.text}
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
}