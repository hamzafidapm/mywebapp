import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { api } from "../api";

const CATS = [
  ["starters", "Starters"], ["mains", "Mains"], ["desserts", "Desserts"], ["drinks", "Drinks"], ["all", "Everything"]
];

const PRICE_RANGES = [
  ["all", "Any price"], ["under20", "Under $20"], ["20to40", "$20 – $40"], ["40plus", "$40+"]
];

const TAG_LABEL = { V: "V", "V option": "V option", GF: "GF", Spicy: "◆", Raw: "◇" };

function firstPrice(price) {
  const match = String(price ?? "").match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function matchesPriceRange(price, range) {
  if (range === "all") return true;
  const n = firstPrice(price);
  if (n === null) return true; // "MP" / unparseable — don't hide it behind a price filter
  if (range === "under20") return n < 20;
  if (range === "20to40") return n >= 20 && n <= 40;
  if (range === "40plus") return n > 40;
  return true;
}

function chipStyle(active) {
  return {
    minHeight: "44px", padding: "0 18px", background: active ? "#E3C173" : "transparent",
    color: active ? "#0E0C0B" : "#C9C0B2", border: `1px solid ${active ? "#E3C173" : "rgba(201,162,74,.24)"}`,
    fontFamily: "'IBM Plex Mono',monospace", fontSize: "11px", letterSpacing: ".16em", textTransform: "uppercase",
    cursor: "pointer", borderRadius: "2px", transition: "all .3s cubic-bezier(.2,.8,.2,1)"
  };
}

function MenuCardSkeleton() {
  return (
    <div aria-hidden="true" style={{ border: "1px solid rgba(201,162,74,.14)", background: "#12100E", padding: "26px", borderRadius: "2px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "16px" }}>
        <div className="sf-skeleton" style={{ height: "23px", width: "62%" }} />
        <div className="sf-skeleton" style={{ height: "13px", width: "34px" }} />
      </div>
      <div className="sf-skeleton" style={{ height: "13px", width: "94%", marginTop: "14px" }} />
      <div className="sf-skeleton" style={{ height: "13px", width: "70%", marginTop: "8px" }} />
      <div style={{ display: "flex", gap: "6px", marginTop: "18px" }}>
        <div className="sf-skeleton" style={{ height: "20px", width: "36px" }} />
        <div className="sf-skeleton" style={{ height: "20px", width: "36px" }} />
      </div>
    </div>
  );
}

export default function Menu() {
  const [cat, setCat] = useState("starters");
  const [priceRange, setPriceRange] = useState("all");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    api.getMenu()
      .then((data) => { if (!cancelled) { setItems(data.items || []); setStatus("ready"); } })
      .catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
  }, []);

  const query = search.trim().toLowerCase();
  const visible = useMemo(() => items.filter((m) => {
    if (cat !== "all" && m.category !== cat) return false;
    if (!matchesPriceRange(m.price, priceRange)) return false;
    if (query && !m.name.toLowerCase().includes(query)) return false;
    return true;
  }), [items, cat, priceRange, query]);

  const menuJsonLd = useMemo(() => {
    if (!items.length) return null;
    const byCategory = {};
    items.forEach((m) => { (byCategory[m.category] ||= []).push(m); });
    return {
      "@context": "https://schema.org",
      "@type": "Menu",
      name: "Sablefire Dinner Menu",
      hasMenuSection: CATS.filter(([id]) => id !== "all" && byCategory[id]?.length).map(([id, name]) => ({
        "@type": "MenuSection",
        name,
        hasMenuItem: byCategory[id].map((m) => ({
          "@type": "MenuItem",
          name: m.name,
          description: m.description,
          offers: { "@type": "Offer", price: firstPrice(m.price) ?? undefined, priceCurrency: "USD" }
        }))
      }))
    };
  }, [items]);

  return (
    <div style={{ padding: "clamp(120px,16vh,180px) clamp(18px,4vw,56px) clamp(70px,10vh,120px)", maxWidth: "1180px", margin: "0 auto" }}>
      <Helmet>
        <title>Menu | Sablefire — Wood-Fired Mediterranean, Seattle</title>
        <meta name="description" content="Starters, mains, desserts and drinks off the hearth at Sablefire in Pioneer Square, Seattle." />
        <link rel="canonical" href="https://sablefire.com/menu" />
        {menuJsonLd && <script type="application/ld+json">{JSON.stringify(menuJsonLd)}</script>}
      </Helmet>

      <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Dinner · served 5pm till late</p>
      <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(40px,7vw,90px)", lineHeight: 1, margin: "0 0 18px", color: "#F4EEE3" }}>The Menu</h1>
      <p style={{ maxWidth: "56ch", fontSize: "15.5px", lineHeight: 1.8, color: "#9C9285", margin: "0 0 34px" }}>Written each Tuesday against the boat list. Ask about the whole-fish special — it changes nightly and sells out by nine.</p>

      <div style={{ marginBottom: "18px", maxWidth: "360px" }}>
        <label htmlFor="menu-search" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0,0,0,0)" }}>Search the menu by dish name</label>
        <div style={{ position: "relative" }}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
            <circle cx="11" cy="11" r="7" fill="none" stroke="#8B8073" strokeWidth="2" />
            <line x1="21" y1="21" x2="16.2" y2="16.2" stroke="#8B8073" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            id="menu-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes…"
            style={{ width: "100%", minHeight: "48px", background: "#12100E", border: "1px solid rgba(201,162,74,.24)", color: "#EDE6DA", padding: "0 16px 0 42px", fontSize: "14px", borderRadius: "2px" }}
          />
        </div>
      </div>

      <div role="tablist" aria-label="Menu categories" style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "14px", position: "sticky", top: "78px", background: "rgba(14,12,11,.92)", backdropFilter: "blur(10px)", padding: "12px 0", zIndex: 40 }}>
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

      <div role="group" aria-label="Filter by price" style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
        {PRICE_RANGES.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={priceRange === id} onClick={() => setPriceRange(id)} style={chipStyle(priceRange === id)}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "38px", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".16em", color: "#8B8073", textTransform: "uppercase" }}>
        <span>V — vegan</span><span>GF — gluten free</span><span>◆ — spicy</span><span>◇ — raw</span>
      </div>

      {status === "error" && <p role="alert" style={{ color: "#E27A55" }}>Couldn't reach the kitchen — please refresh.</p>}

      {status === "loading" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,330px),1fr))", gap: "14px" }} aria-busy="true" aria-live="polite">
          <span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0,0,0,0)" }}>Loading the menu…</span>
          {Array.from({ length: 6 }).map((_, i) => <MenuCardSkeleton key={i} />)}
        </div>
      )}

      {status === "ready" && visible.length === 0 && (
        <p style={{ color: "#8B8073" }}>No dishes match{query ? ` “${search.trim()}”` : ""} right now — try another filter.</p>
      )}

      {status === "ready" && visible.length > 0 && (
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
      )}

      <div style={{ marginTop: "60px", padding: "36px", border: "1px solid rgba(201,162,74,.18)", display: "flex", flexWrap: "wrap", gap: "22px", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(22px,3vw,32px)", margin: 0, color: "#F4EEE3" }}>Hungry now? The hearth is lit.</p>
        <Link to="/reservations" className="sf-ghost-btn" style={{ display: "inline-flex", alignItems: "center", minHeight: "52px", padding: "0 30px", background: "#C6522A", color: "#FFFFFF", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase" }}>Reserve a Table</Link>
      </div>
    </div>
  );
}
