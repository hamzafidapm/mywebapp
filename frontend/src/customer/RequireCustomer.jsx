import { Navigate } from "react-router-dom";
import { useCustomerAuth } from "./CustomerAuthContext";

export default function RequireCustomer({ children }) {
  const { customer, ready } = useCustomerAuth();
  if (!ready) return <div style={{ padding: "80px", color: "#9C9285", fontFamily: "'IBM Plex Mono',monospace" }}>Checking session…</div>;
  if (!customer) return <Navigate to="/account/login" replace />;
  return children;
}
