import { useState } from "react";
import { useAdminAuth } from "./AdminAuthContext";
import ReservationsTab from "./tabs/ReservationsTab";
import MenuTab from "./tabs/MenuTab";
import ReviewsTab from "./tabs/ReviewsTab";
import MessagesTab from "./tabs/MessagesTab";

const TABS = [
  ["reservations", "Reservations", ReservationsTab],
  ["menu", "Menu", MenuTab],
  ["reviews", "Reviews", ReviewsTab],
  ["messages", "Messages", MessagesTab]
];

export default function AdminDashboard() {
  const { admin, logout } = useAdminAuth();
  const [tab, setTab] = useState("reservations");
  const Active = TABS.find(([id]) => id === tab)[2];

  return (
    <div style={{ minHeight: "100vh", background: "#0E0C0B", color: "#EDE6DA", fontFamily: "'Jost',system-ui,sans-serif", fontWeight: 300 }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 28px", borderBottom: "1px solid rgba(201,162,74,.16)" }}>
        <div>
          <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "22px", letterSpacing: ".1em", color: "#EDE6DA", textTransform: "uppercase" }}>Sablefire</span>
          <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".2em", color: "#9C8B6A", marginLeft: "10px", textTransform: "uppercase" }}>Staff dashboard</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "11px", color: "#9C9285" }}>{admin?.name} · {admin?.role}</span>
          <button onClick={logout} style={{ minHeight: "36px", padding: "0 14px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "11px", letterSpacing: ".1em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" }}>Sign out</button>
        </div>
      </header>

      <div style={{ display: "flex", gap: "8px", padding: "20px 28px 0", flexWrap: "wrap" }}>
        {TABS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              minHeight: "40px", padding: "0 18px", background: tab === id ? "#E3C173" : "transparent",
              color: tab === id ? "#0E0C0B" : "#C9C0B2", border: `1px solid ${tab === id ? "#E3C173" : "rgba(201,162,74,.24)"}`,
              fontSize: "11.5px", letterSpacing: ".14em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px"
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ padding: "28px" }}>
        <Active />
      </div>
    </div>
  );
}
