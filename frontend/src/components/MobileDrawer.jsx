import { Link } from "react-router-dom";

const drawerLink = { fontFamily: "'Cormorant Garamond',serif", fontSize: "34px", color: "#EDE6DA", padding: "12px 0", borderBottom: "1px solid rgba(201,162,74,.14)" };

export default function MobileDrawer({ open, onClose }) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 130, background: "#0B0A09",
        transform: open ? "translateX(0)" : "translateX(100%)",
        transition: "transform .5s cubic-bezier(.4,0,.2,1)",
        visibility: open ? "visible" : "hidden"
      }}
    >
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "18px" }}>
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          style={{ width: "46px", height: "46px", background: "transparent", border: "1px solid rgba(201,162,74,.35)", color: "#E3C173", fontSize: "20px", cursor: "pointer", borderRadius: "2px" }}
        >
          ×
        </button>
      </div>
      <nav aria-label="Mobile" style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "20px 28px" }}>
        <Link to="/" onClick={onClose} style={drawerLink}>Home</Link>
        <Link to="/menu" onClick={onClose} style={drawerLink}>Menu</Link>
        <Link to="/reservations" onClick={onClose} style={drawerLink}>Reservations</Link>
        <Link to="/gallery" onClick={onClose} style={drawerLink}>Gallery</Link>
        <Link to="/contact" onClick={onClose} style={{ ...drawerLink, borderBottom: "none" }}>Visit &amp; Contact</Link>
        <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "11px", letterSpacing: ".2em", color: "#8B8073", marginTop: "28px", lineHeight: 2 }}>
          114 S JACKSON ST<br />SEATTLE, WA 98104<br />+1 (206) 555-0142
        </p>
      </nav>
    </div>
  );
}
