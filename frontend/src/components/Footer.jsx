import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid rgba(201,162,74,.14)", padding: "clamp(48px,7vh,80px) clamp(18px,4vw,56px) 120px", background: "#0B0A09" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "36px" }}>
        <div>
          <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "28px", letterSpacing: ".16em", textTransform: "uppercase", margin: "0 0 12px", color: "#EDE6DA" }}>Sablefire</p>
          <p style={{ fontSize: "13.5px", lineHeight: 1.9, color: "#7E7568", margin: 0 }}>Wood-fired Mediterranean<br />Pioneer Square, Seattle</p>
        </div>
        <div>
          <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".28em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Visit</p>
          <p style={{ fontSize: "13.5px", lineHeight: 1.9, color: "#7E7568", margin: 0 }}>114 S Jackson St<br />Seattle, WA 98104<br /><a href="tel:+12065550142">+1 (206) 555-0142</a></p>
        </div>
        <div>
          <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".28em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Pages</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px" }}>
            <Link to="/menu">Menu</Link>
            <Link to="/reservations">Reservations</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/contact">Visit &amp; Contact</Link>
          </div>
        </div>
        <div>
          <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".28em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Hours</p>
          <p style={{ fontSize: "13.5px", lineHeight: 1.9, color: "#7E7568", margin: 0 }}>Tue–Thu 5–10pm<br />Fri–Sat 4:30–11:30pm<br />Sun 4:30–9pm</p>
        </div>
      </div>
      <p style={{ maxWidth: "1180px", margin: "48px auto 0", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".2em", color: "#4E4840", textTransform: "uppercase" }}>
        © 2026 Sablefire — all fire, no gas
      </p>
    </footer>
  );
}
