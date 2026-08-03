import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Lightbox from "../components/Lightbox";
import { GALLERY } from "../data/gallery";

export default function Gallery() {
  const [active, setActive] = useState(null);

  return (
    <div style={{ padding: "clamp(120px,16vh,180px) clamp(18px,4vw,56px) clamp(70px,10vh,120px)", maxWidth: "1180px", margin: "0 auto" }}>
      <Helmet>
        <title>Gallery | Sablefire — The Room &amp; the Fire, Seattle</title>
        <meta name="description" content="Photos of the Sablefire dining room, hearth, terrace and plates in Pioneer Square, Seattle." />
        <link rel="canonical" href="https://sablefire.com/gallery" />
      </Helmet>

      <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Gallery</p>
      <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(40px,7vw,90px)", lineHeight: 1, margin: "0 0 44px", color: "#F4EEE3" }}>The room &amp; the fire</h1>

      <div style={{ columns: "300px", columnGap: "12px" }}>
        {GALLERY.map((g, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(g)}
            aria-label={g.alt}
            style={{ position: "relative", display: "block", width: "100%", height: g.h + "px", marginBottom: "12px", breakInside: "avoid", overflow: "hidden", border: "1px solid rgba(201,162,74,.14)", borderRadius: "2px", cursor: "zoom-in", padding: 0, backgroundColor: "#15100D", animation: `sfRise .5s cubic-bezier(.2,.8,.2,1) ${i * 0.05}s both` }}
          >
            <img src={g.img} srcSet={g.srcSet} sizes="(max-width: 700px) 92vw, 300px" width="900" height="720" loading="lazy" decoding="async" alt={g.alt} className="sf-tile-zoom" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </button>
        ))}
      </div>

      <Lightbox item={active} onClose={() => setActive(null)} />
    </div>
  );
}
