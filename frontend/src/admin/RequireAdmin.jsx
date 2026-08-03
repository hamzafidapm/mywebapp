import { Navigate } from "react-router-dom";
import { useAdminAuth } from "./AdminAuthContext";

export default function RequireAdmin({ children }) {
  const { admin, ready } = useAdminAuth();
  if (!ready) return <div style={{ padding: "80px", color: "#9C9285", fontFamily: "'IBM Plex Mono',monospace" }}>Checking session…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}
