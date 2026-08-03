import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { api } from "../api";

const CATS = [
  ["starters", "Starters"], ["mains", "Mains"], ["desserts", "Desserts"], ["drinks", "Drinks"], ["all", "Everything"]
];

const TAG_LABEL = { V: "V", "V option": "V option", GF: "GF", Spicy: "◆", Raw: "◇" };

export default function Menu() {
  const [cat, setCat] = useState("starters");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    api.getMenu()
      .then((data) => { if (!cancelled) { setItems(data.items || []); setStatus("ready"); } })
      .catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
  }, []);

  const visible = items.filter((m) => cat === "all" || m.category === cat);

  return (
    <div style={{ padding: "clamp(120px,16vh,180px) clamp(18px,4vw,56px) clamp(70px,10vh,120px)", maxWidth: "1180px", margin: "0 auto" }}>
      <Helmet>
        <title>Menu | Sablefire — Wood-Fired Mediterranean, Seattle</title>
        <meta name="description" content="Starters, mains, desserts and drinks off the hearth at Sablefire in Pioneer Square, Seattle." />
        <link rel="canonical" href="https://sablefire.com/menu" />
      </Helmet>

      <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Dinner · served 5pm till late</p>
      <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(40px,7vw,90px)", lineHeight: 1, margin: "0 0 18px", color: "#F4EEE3" }}>The Menu</h1>
      <p style={{ maxWidth: "56ch", fontSize: "15.5px", lineHeight: 1.8, color: "#9C9285", margin: "0 0 44px" }}>Written each Tuesday against the boat list. Ask about the whole-fish special — it changes nightly and sells out by nine.</p>

      <div role="tablist" aria-label="Menu categories" style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "16px", position: "sticky", top: "78px", background: "rgba(14,12,11,.92)", backdropFilter: "blur(10px)", padding: "12px 0", zIndex: 40 }}>
        {CATS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={cat === id}
            onClick={() => setCat(id)}
            style={{
              minHeight: "46px", padding: "0 22px", background: cat === id ? "#E3C173" : "transparent",
              color: cat === id ? "#0E0C0B" : "#C9C0B2", border: `1px solid ${cat === id ? "#E3C173" : "rgba(201,162,74,.24)"}`,
              fontSize: "11.5px", letterSpacing: ".2em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px",
              transition: "all .35s cubic-bezier(.2,.8,.2,1)"
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "38px", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".16em", color: "#7E7568", textTransform: "uppercase" }}>
        <span>V — vegan</span><span>GF — gluten free</span><span>◆ — spicy</span><span>◇ — raw</span>
      </div>

      {status === "loading" && <p style={{ color: "#8B8073" }}>Loading the menu…</p>}
      {status === "error" && <p style={{ color: "#E27A55" }}>Couldn't reach the kitchen — please refresh.</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,330px),1fr))", gap: "14px" }}>
        {visible.map((m) => (
          <article key={m.id} className="sf-menu-card" style={{ border: "1px solid rgba(201,162,74,.14)", background: "#12100E", padding: "26px", borderRadius: "2px", animation: "sfRise .5s cubic-bezier(.2,.8,.2,1) both" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px" }}>
              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 400, fontSize: "23px", margin: 0, color: "#F4EEE3" }}>{m.name}</h2>
              <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "13px", color: "#C9A24A", whiteSpace: "nowrap" }}>{m.price === "MP" ? "MP" : `$${m.price}`}</span>
            </div>
            <p style={{ fontSize: "14px", lineHeight: 1.7, color: "#948A7C", margin: "10px 0 0", textWrap: "pretty" }}>{m.description}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "16px" }}>
              {(m.dietaryTags || []).map((t) => (
                <span key={t} style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "9.5px", letterSpacing: ".16em", color: "#C6864A", border: "1px solid rgba(198,134,74,.4)", padding: "4px 8px", borderRadius: "2px" }}>{TAG_LABEL[t] || t}</span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div style={{ marginTop: "60px", padding: "36px", border: "1px solid rgba(201,162,74,.18)", display: "flex", flexWrap: "wrap", gap: "22px", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(22px,3vw,32px)", margin: 0, color: "#F4EEE3" }}>Hungry now? The hearth is lit.</p>
        <Link to="/reservations" className="sf-ghost-btn" style={{ display: "inline-flex", alignItems: "center", minHeight: "52px", padding: "0 30px", background: "#C6522A", color: "#FFF3E4", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase" }}>Reserve a Table</Link>
      </div>
    </div>
  );
}
