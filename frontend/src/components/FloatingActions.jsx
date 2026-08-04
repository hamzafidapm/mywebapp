import { Link } from "react-router-dom";

export default function FloatingActions() {
  return (
    <div style={{ position: "fixed", right: "clamp(14px,2.5vw,28px)", bottom: "clamp(14px,2.5vw,28px)", zIndex: 100, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "12px" }}>
      <a
        href="https://wa.me/12065550142"
        aria-label="Message Sablefire on WhatsApp"
        className="sf-fab"
        style={{ width: "52px", height: "52px", borderRadius: "50%", background: "#12100E", border: "1px solid rgba(201,162,74,.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'IBM Plex Mono',monospace", fontSize: "9px", letterSpacing: ".08em", color: "#E3C173" }}
      >
        CHAT
      </a>
      <a
        href="tel:+12065550142"
        aria-label="Call Sablefire"
        className="sf-fab"
        style={{ width: "52px", height: "52px", borderRadius: "50%", background: "#12100E", border: "1px solid rgba(201,162,74,.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'IBM Plex Mono',monospace", fontSize: "9px", letterSpacing: ".08em", color: "#E3C173" }}
      >
        CALL
      </a>
      <Link
        to="/reservations"
        className="sf-fab"
        style={{ display: "inline-flex", alignItems: "center", minHeight: "52px", padding: "0 24px", borderRadius: "26px", background: "#C6522A", color: "#FFFFFF", fontSize: "11.5px", letterSpacing: ".22em", textTransform: "uppercase", animation: "sfPulse 3.2s ease-in-out infinite" }}
      >
        Reserve Now
      </Link>
    </div>
  );
}
