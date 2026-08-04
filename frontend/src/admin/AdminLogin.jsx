import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthContext";

const field = { width: "100%", minHeight: "50px", background: "#0E0C0B", border: "1px solid rgba(201,162,74,.24)", color: "#EDE6DA", padding: "0 14px", fontSize: "15px", borderRadius: "2px" };
const label = { display: "block", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".2em", color: "#9C9285", textTransform: "uppercase", marginBottom: "8px" };

export default function AdminLogin() {
  const { admin, ready, login } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (ready && admin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0E0C0B", padding: "24px" }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: "380px", border: "1px solid rgba(201,162,74,.18)", background: "#12100E", padding: "40px 32px" }}>
        <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 10px" }}>Sablefire</p>
        <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "34px", margin: "0 0 28px", color: "#F4EEE3" }}>Staff sign in</h1>

        <label htmlFor="aemail" style={label}>Email</label>
        <input id="aemail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ ...field, marginBottom: "18px" }} required />

        <label htmlFor="apass" style={label}>Password</label>
        <input id="apass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...field, marginBottom: "22px" }} required />

        {error && <p role="alert" style={{ color: "#E27A55", fontSize: "13px", margin: "0 0 18px" }}>{error}</p>}

        <button type="submit" disabled={busy} className="sf-btn-primary" style={{ width: "100%", minHeight: "50px", background: "#C6522A", border: "none", color: "#FFFFFF", fontSize: "12px", letterSpacing: ".2em", textTransform: "uppercase", cursor: busy ? "wait" : "pointer", borderRadius: "2px" }}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
