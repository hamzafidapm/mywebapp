import { Link } from "react-router-dom";

const linkStyle = { fontSize: "13px", letterSpacing: ".2em", textTransform: "uppercase", color: "#C9C0B2", padding: "12px 0" };

export default function Nav({ navRef, onToggleDrawer }) {
  return (
    <header
      ref={navRef}
      style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 110,
        padding: "18px clamp(18px,4vw,56px)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px",
        background: "transparent", borderBottom: "1px solid transparent",
        transition: "background .45s ease, border-color .45s ease, padding .45s ease, backdrop-filter .45s ease"
      }}
    >
      <Link to="/" style={{ display: "flex", alignItems: "baseline", gap: "10px", minHeight: "44px", alignContent: "center", flexWrap: "wrap" }}>
        <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "26px", letterSpacing: ".16em", color: "#EDE6DA", textTransform: "uppercase" }}>Sablefire</span>
        <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "9px", letterSpacing: ".34em", color: "#9C8B6A", textTransform: "uppercase" }}>est. 2019</span>
      </Link>

      <nav aria-label="Primary" className="sf-desktop-nav" style={{ alignItems: "center", gap: "clamp(18px,2.4vw,38px)" }}>
        <Link to="/" className="sf-navlink" style={linkStyle}>Home</Link>
        <Link to="/menu" className="sf-navlink" style={linkStyle}>Menu</Link>
        <Link to="/gallery" className="sf-navlink" style={linkStyle}>Gallery</Link>
        <Link to="/contact" className="sf-navlink" style={linkStyle}>Visit</Link>
        <Link
          to="/reservations"
          className="sf-btn-primary"
          style={{ fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", color: "#0E0C0B", background: "#E3C173", padding: "14px 24px", borderRadius: "2px" }}
        >
          Reserve
        </Link>
      </nav>

      <button
        type="button"
        aria-label="Open menu"
        onClick={onToggleDrawer}
        className="sf-mobile-toggle"
        style={{ width: "46px", height: "46px", alignItems: "center", justifyContent: "center", background: "transparent", border: "1px solid rgba(201,162,74,.35)", borderRadius: "2px", cursor: "pointer", flexDirection: "column", gap: "5px" }}
      >
        <span style={{ display: "block", width: "18px", height: "1px", background: "#E3C173" }} />
        <span style={{ display: "block", width: "18px", height: "1px", background: "#E3C173" }} />
        <span style={{ display: "block", width: "12px", height: "1px", background: "#E3C173" }} />
      </button>
    </header>
  );
}
