import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";
import RotatingText from "../components/RotatingText";

const PILLARS = ["Minimal", "Productive", "Modern", "Collaborative"];

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemoLogin = async () => {
    setError("");
    setDemoLoading(true);
    try {
      await login("demo@workloom.app", "demo1234");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Demo server is waking up — please try again in a few seconds.");
    } finally {
      setDemoLoading(false);
    }
  };
  const { login } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const isLight = theme === "light";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1.5rem", position: "relative" }}>
      <div style={{ position: "fixed", top: "1.1rem", right: "1.25rem", zIndex: 50 }}>
        <ThemeToggle />
      </div>

      {/* Extra-large Hero Header floating directly on Silk */}
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <span style={{ fontSize: "clamp(3.2rem, 7vw, 5.2rem)", fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1 }}>
            Workloom
          </span>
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
              fontSize: "clamp(2.6rem, 5.8vw, 4.4rem)",
              fontWeight: 700,
              borderRadius: "0.3em",
              padding: "0.08em 0.42em",
              lineHeight: 1.08,
            }}
          />
        </div>

        <p style={{ margin: "0 0 0.35rem", fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)", fontWeight: 600, opacity: 0.96 }}>
          Weave your work into progress.
        </p>
        <p style={{ margin: 0, fontSize: "clamp(1rem, 1.6vw, 1.2rem)", color: "var(--text-muted)" }}>
          One workspace. Every task. Zero chaos.
        </p>
      </div>

      {/* Transparent glass card strictly for the Login form */}
      <div className="glass-panel" style={{ width: "100%", maxWidth: 420, padding: "2rem" }}>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.95rem" }}>
          <div style={{ display: "grid", gap: "0.35rem" }}>
            <label style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Email</label>
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ display: "grid", gap: "0.35rem" }}>
            <label style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Password</label>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <input
                className="input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: "100%", paddingRight: "2.6rem" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: "0.65rem",
                  background: "transparent",
                  border: "none",
                  padding: "0.2rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  color: "var(--text-muted)",
                }}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          <div style={{ textAlign: "right", marginTop: "0.1rem", position: "relative", zIndex: 2 }}><Link to="/forgot-password" style={{ fontSize: "0.88rem", color: "#ffffff", textDecoration: "underline", fontWeight: 600 }}>
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="btn btn-coral" style={{ marginTop: "0.25rem" }}>
            Sign In
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleDemoLogin}
            disabled={demoLoading}
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.22)",
              color: "inherit",
            }}
          >
            {demoLoading ? "Waking up server..." : "Try Live Demo"}
          </button>
        </form>

        <p style={{ margin: "1.25rem 0 0", textAlign: "center", fontSize: "0.88rem", color: "var(--text-muted)" }}>
          Don&apos;t have an account? <Link to="/register" style={{ color: "var(--coral)", fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}