import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Boxes, Lock, Mail } from "lucide-react";

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("admin@minierp.com");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to sign in. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-content" style={{ maxWidth: "420px" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <div className="sidebar-logo-icon" style={{ margin: "0 auto 1rem auto", width: "48px", height: "48px" }}>
          <Boxes size={28} />
        </div>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Mini ERP + CRM</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Sign in to access your business operations portal</p>
      </div>

      {error && (
        <div style={{
          background: "var(--danger-bg)",
          color: "var(--danger)",
          padding: "0.75rem",
          borderRadius: "var(--radius-sm)",
          marginBottom: "1rem",
          fontSize: "0.85rem",
          textAlign: "center"
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div>
          <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>Email Address</label>
          <div style={{ position: "relative" }}>
            <Mail size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input
              type="email"
              required
              className="input-field"
              style={{ paddingLeft: "2.5rem" }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>Password</label>
          <div style={{ position: "relative" }}>
            <Lock size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input
              type="password"
              required
              className="input-field"
              style={{ paddingLeft: "2.5rem" }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
          {loading ? "Authenticating..." : "Sign In to Dashboard"}
        </button>

        <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", marginTop: "1rem" }}>
          Demo Dev Accounts: <br />
          <code>admin@minierp.com</code> | Password: <code>Password123!</code>
        </div>
      </form>
    </div>
  );
};
