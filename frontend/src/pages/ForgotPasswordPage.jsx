import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import ThemeToggle from "../components/ThemeToggle";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const requestOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");
    try {
      const res = await axios.post(`${API}/auth/forgot-password`, { identifier: email });
      setMsg(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");
    if (otp.length !== 5 || new Set(otp).size !== 5) {
      setError("OTP must be 5 different digits.");
      return;
    }
    try {
      const res = await axios.post(`${API}/auth/reset-password`, { identifier: email, otp, newPassword });
      setMsg(res.data.message);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed");
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "1.5rem", position: "relative" }}>
      <div style={{ position: "fixed", top: "1.1rem", right: "1.25rem", zIndex: 50 }}>
        <ThemeToggle />
      </div>

      <div className="glass-panel" style={{ width: "100%", maxWidth: 420, padding: "2rem" }}>
        <h2 style={{ margin: "0 0 0.35rem" }}>Reset Password</h2>
        <p style={{ margin: "0 0 1.25rem", fontSize: "0.88rem", color: "var(--text-muted)" }}>
          {step === 1
            ? "Enter your registered email address to receive a 5-digit OTP."
            : "Enter the 5 different digits sent to your email and choose a new password."}
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: "0.9rem", color: "#a7f3d0" }}>{msg}</div>}

        {step === 1 ? (
          <form onSubmit={requestOtp} style={{ display: "grid", gap: "0.9rem" }}>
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
            <button type="submit" className="btn btn-coral">Send OTP</button>
          </form>
        ) : (
          <form onSubmit={resetPassword} style={{ display: "grid", gap: "0.9rem" }}>
            <div style={{ display: "grid", gap: "0.35rem" }}>
              <label style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>5-Digit OTP</label>
              <input
                className="input"
                type="text"
                inputMode="numeric"
                maxLength={5}
                placeholder="e.g. 49107"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                required
              />
            </div>
            <div style={{ display: "grid", gap: "0.35rem" }}>
              <label style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>New Password</label>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <input
                  className="input"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
            <button type="submit" className="btn btn-coral">Reset Password</button>
          </form>
        )}

        <p style={{ margin: "1.25rem 0 0", textAlign: "center", fontSize: "0.88rem", color: "var(--text-muted)" }}>
          Remembered it? <Link to="/login" style={{ color: "var(--coral)", fontWeight: 600 }}>Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}