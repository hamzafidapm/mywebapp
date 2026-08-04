import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Reveal from "../components/Reveal";
import EmberField from "../components/EmberField";
import { api } from "../api";
import { FEATURED, IG } from "../data/gallery";

const FALLBACK_REVIEWS = [
  { id: "f1", customerName: "Marisol Vega", comment: "The whole branzino off the hearth is the best thing I have eaten in Seattle this year. Nothing arrived that the fire hadn't argued with first." },
  { id: "f2", customerName: "Devon Achebe", comment: "A dining room that smells like a beach bonfire and behaves like a Michelin kitchen. The lamb shoulder is worth the two-week wait." },
  { id: "f3", customerName: "Priya Raman", comment: "We booked the fire counter for our anniversary. Noor sent out an extra flatbread and I have thought about it every week since." }
];

const kicker = { fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" };
const h2Style = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(34px,5vw,62px)", lineHeight: 1.02, margin: 0, color: "#F4EEE3" };

export default function Home() {
  const marqueeRef = useRef(null);
  const quoteRef = useRef(null);
  const rafRef = useRef(null);
  const mxRef = useRef(0);
  const pausedRef = useRef(false);

  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);
  const [review, setReview] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api.getReviews().then((data) => {
      if (!cancelled && data?.reviews?.length) setReviews(data.reviews);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setReview((r) => (r + 1) % reviews.length), 6500);
    return () => clearInterval(timer);
  }, [reviews.length]);

  useEffect(() => {
    if (quoteRef.current) quoteRef.current.style.transform = `translateX(${-100 * review}%)`;
  }, [review]);

  useEffect(() => {
    mxRef.current = 0;
    const doubled = FEATURED.length;
    const tick = () => {
      const el = marqueeRef.current;
      if (el) {
        if (!pausedRef.current && !document.hidden) {
          mxRef.current -= 0.55;
          const half = el.scrollWidth / 2;
          if (half && -mxRef.current >= half) mxRef.current += half;
          el.style.transform = `translateX(${mxRef.current}px)`;
        }
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const dishes = [...FEATURED, ...FEATURED];

  return (
    <div>
      <Helmet>
        <title>Sablefire | Wood-Fired Mediterranean Restaurant in Seattle</title>
        <meta name="description" content="Sablefire is a wood-fired Mediterranean restaurant in Seattle's Pioneer Square. Live-fire seafood, hearth breads, and a coastal wine list. Reserve a table tonight." />
        <link rel="canonical" href="https://sablefire.com/" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: "Sablefire",
          image: "https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/dining-room.jpg",
          url: "https://sablefire.com/",
          telephone: "+1-206-555-0142",
          servesCuisine: "Mediterranean",
          priceRange: "$$$",
          address: {
            "@type": "PostalAddress",
            streetAddress: "114 S Jackson St",
            addressLocality: "Seattle",
            addressRegion: "WA",
            postalCode: "98104",
            addressCountry: "US"
          },
          geo: { "@type": "GeoCoordinates", latitude: 47.5995, longitude: -122.3331 },
          openingHoursSpecification: [
            { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday"], opens: "17:00", closes: "22:00" },
            { "@type": "OpeningHoursSpecification", dayOfWeek: ["Friday", "Saturday"], opens: "16:30", closes: "23:30" },
            { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "16:30", closes: "21:00" }
          ],
          hasMenu: "https://sablefire.com/menu",
          acceptsReservations: "True",
          sameAs: ["https://instagram.com"]
        })}</script>
      </Helmet>

      {/* HERO */}
      <section aria-labelledby="hero-title" style={{ position: "relative", minHeight: "100svh", display: "flex", alignItems: "flex-end", padding: "120px clamp(18px,4vw,56px) clamp(40px,6vh,72px)", overflow: "hidden" }}>
        <img
          src="https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/dining-room-md.jpg"
          srcSet="https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/dining-room-sm.jpg 520w, https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/dining-room-md.jpg 900w, https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/dining-room.jpg 1600w"
          sizes="100vw" width="1536" height="1024" fetchPriority="high" decoding="async"
          alt="The candlelit Sablefire dining room at dusk with the open hearth kitchen behind"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 55%", animation: "sfFade 1.6s ease both" }}
        />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(110% 80% at 70% 35%,rgba(122,48,18,.45) 0%,rgba(14,12,11,.6) 55%,rgba(14,12,11,.9) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,#0E0C0B 3%,rgba(14,12,11,.82) 32%,rgba(14,12,11,.3) 74%)" }} />
        <EmberField />
        <div style={{ position: "relative", maxWidth: "1180px", width: "100%", margin: "0 auto" }}>
          <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "11px", letterSpacing: ".42em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 22px", animation: "sfRise .9s cubic-bezier(.2,.8,.2,1) .1s both" }}>Pioneer Square · Seattle</p>
          <h1 id="hero-title" style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(46px,9.2vw,132px)", lineHeight: 0.94, letterSpacing: "-.015em", margin: 0, color: "#F4EEE3", textWrap: "balance" }}>
            <span style={{ display: "inline-block", animation: "sfRise 1s cubic-bezier(.2,.8,.2,1) .22s both" }}>Cooked</span>{" "}
            <span style={{ display: "inline-block", animation: "sfRise 1s cubic-bezier(.2,.8,.2,1) .34s both" }}>only</span>{" "}
            <span style={{ display: "inline-block", animation: "sfRise 1s cubic-bezier(.2,.8,.2,1) .46s both" }}>by</span>{" "}
            <span style={{ display: "inline-block", fontStyle: "italic", color: "#E3C173", animation: "sfRise 1s cubic-bezier(.2,.8,.2,1) .58s both" }}>fire.</span>
          </h1>
          <p style={{ maxWidth: "52ch", fontSize: "clamp(15px,1.5vw,19px)", lineHeight: 1.75, color: "#B7AC9C", margin: "26px 0 38px", textWrap: "pretty", animation: "sfRise 1s cubic-bezier(.2,.8,.2,1) .72s both" }}>
            Mediterranean live-fire cooking on a single oak hearth — whole fish, hand-rolled flatbread, and coastal wine, four blocks from the water.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", animation: "sfRise 1s cubic-bezier(.2,.8,.2,1) .86s both" }}>
            <Link to="/reservations" className="sf-btn-primary" style={{ display: "inline-flex", alignItems: "center", minHeight: "56px", padding: "0 34px", background: "#C6522A", color: "#FFFFFF", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase", borderRadius: "2px" }}>Reserve a Table</Link>
            <Link to="/menu" className="sf-btn-outline" style={{ display: "inline-flex", alignItems: "center", minHeight: "56px", padding: "0 34px", border: "1px solid rgba(227,193,115,.42)", color: "#E3C173", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase", borderRadius: "2px" }}>View Menu</Link>
          </div>
        </div>
        <div aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: "18px", transform: "translateX(-50%)", fontFamily: "'IBM Plex Mono',monospace", fontSize: "9px", letterSpacing: ".36em", color: "#8B8073", animation: "sfFade 1.4s ease 1.4s both" }}>SCROLL</div>
      </section>

      {/* FEATURED */}
      <Reveal style={{ padding: "clamp(70px,10vh,130px) 0", borderTop: "1px solid rgba(201,162,74,.12)" }} aria-labelledby="featured-title">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "18px", maxWidth: "1180px", margin: "0 auto 46px", padding: "0 clamp(18px,4vw,56px)" }}>
          <div>
            <p style={kicker}>01 — From the hearth</p>
            <h2 id="featured-title" style={h2Style}>Signature plates</h2>
          </div>
          <Link to="/menu" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", padding: "12px 0", borderBottom: "1px solid rgba(227,193,115,.4)" }}>Full menu →</Link>
        </div>
        <div
          onMouseEnter={() => { pausedRef.current = true; }}
          onMouseLeave={() => { pausedRef.current = false; }}
          style={{ overflow: "hidden", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)" }}
        >
          <div ref={marqueeRef} style={{ display: "flex", gap: "22px", width: "max-content", padding: "0 clamp(18px,4vw,56px)" }}>
            {dishes.map((dish, i) => (
              <article key={i} style={{ width: "clamp(250px,26vw,340px)", flex: "0 0 auto" }}>
                <div className="sf-card-lift" style={{ height: "clamp(280px,32vw,400px)", borderRadius: "2px", overflow: "hidden", background: "#1A1210", border: "1px solid rgba(201,162,74,.16)" }}>
                  <img src={dish.img} srcSet={dish.srcSet} sizes="(max-width: 700px) 60vw, 340px" width="900" height="720" loading="lazy" decoding="async" alt={dish.alt} className="sf-img-zoom" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 400, fontSize: "24px", margin: "18px 0 6px", color: "#F4EEE3" }}>{dish.name}</h3>
                <p style={{ fontSize: "13.5px", lineHeight: 1.65, color: "#948A7C", margin: "0 0 8px" }}>{dish.desc}</p>
                <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "12px", color: "#C9A24A", margin: 0 }}>${dish.price}</p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ABOUT */}
      <Reveal style={{ padding: "clamp(70px,10vh,130px) clamp(18px,4vw,56px)", background: "#12100E" }} aria-labelledby="about-title">
        <div style={{ maxWidth: "1180px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: "clamp(32px,5vw,72px)", alignItems: "center" }}>
          <div style={{ aspectRatio: "4/5", borderRadius: "2px", overflow: "hidden", background: "#15100D", border: "1px solid rgba(201,162,74,.16)" }}>
            <img src="https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/chef-plating-md.jpg" srcSet="https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/chef-plating-sm.jpg 520w, https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/chef-plating-md.jpg 900w, https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/chef-plating.jpg 1600w" sizes="(max-width: 700px) 92vw, 520px" width="900" height="720" loading="lazy" decoding="async" alt="Chef Noor Haddad finishing a hearth-roasted plate with micro herbs in the open kitchen" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% center", display: "block" }} />
          </div>
          <div>
            <p style={kicker}>02 — Our story</p>
            <h2 id="about-title" style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(32px,4.4vw,56px)", lineHeight: 1.06, margin: "0 0 24px", color: "#F4EEE3" }}>One fire, lit at noon, out at midnight.</h2>
            <p style={{ fontSize: "16px", lineHeight: 1.85, color: "#B0A596", margin: "0 0 18px", textWrap: "pretty" }}>Sablefire has no gas line. Everything that reaches your table passes over a single oak-and-madrona hearth that chef Noor Haddad lights each afternoon — a discipline borrowed from the coastal grills of Cádiz and Beirut, where her family has cooked for three generations.</p>
            <p style={{ fontSize: "16px", lineHeight: 1.85, color: "#B0A596", margin: "0 0 32px", textWrap: "pretty" }}>We buy whole fish from boats at Fishermen's Terminal, mill our flour weekly, and change a third of the menu with the tide charts. Nothing is plated that the fire didn't touch.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: "24px", borderTop: "1px solid rgba(201,162,74,.16)", paddingTop: "26px" }}>
              <div><p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "38px", color: "#E3C173", margin: 0 }}>4.8</p><p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".2em", color: "#8B8073", textTransform: "uppercase", margin: "4px 0 0" }}>612 reviews</p></div>
              <div><p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "38px", color: "#E3C173", margin: 0 }}>7</p><p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".2em", color: "#8B8073", textTransform: "uppercase", margin: "4px 0 0" }}>years on Jackson</p></div>
              <div><p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "38px", color: "#E3C173", margin: 0 }}>1</p><p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".2em", color: "#8B8073", textTransform: "uppercase", margin: "4px 0 0" }}>hearth, no gas</p></div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* REVIEWS */}
      <Reveal style={{ padding: "clamp(70px,10vh,130px) clamp(18px,4vw,56px)" }} aria-labelledby="reviews-title">
        <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
          <p style={kicker}>03 — Guests</p>
          <h2 id="reviews-title" style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(30px,4vw,50px)", margin: "0 0 46px", color: "#F4EEE3" }}>What the room says</h2>
          <div style={{ overflow: "hidden" }}>
            <div ref={quoteRef} style={{ display: "flex", transition: "transform .7s cubic-bezier(.4,0,.2,1)" }}>
              {reviews.map((r) => (
                <blockquote key={r.id} style={{ flex: "0 0 100%", margin: 0, padding: "0 clamp(6px,3vw,40px)" }}>
                  <p style={{ fontFamily: "'Cormorant Garamond',serif", fontStyle: "italic", fontWeight: 300, fontSize: "clamp(21px,2.7vw,32px)", lineHeight: 1.5, color: "#E8E0D3", margin: "0 0 26px", textWrap: "pretty" }}>“{r.comment}”</p>
                  <footer style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10.5px", letterSpacing: ".24em", color: "#9C8B6A", textTransform: "uppercase" }}>{r.customerName}</footer>
                </blockquote>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "38px" }}>
            {reviews.map((r, i) => (
              <button
                key={r.id}
                type="button"
                aria-label={`Show review ${i + 1}`}
                onClick={() => setReview(i)}
                style={{ width: i === review ? "28px" : "8px", height: "8px", borderRadius: "4px", border: "none", padding: 0, cursor: "pointer", background: i === review ? "#E3C173" : "rgba(227,193,115,.28)", transition: "all .4s cubic-bezier(.2,.8,.2,1)" }}
              />
            ))}
          </div>
        </div>
      </Reveal>

      {/* AS SEEN IN — placeholder until real press mentions/logos are supplied */}
      <Reveal style={{ padding: "0 0 clamp(60px,9vh,110px)" }} aria-labelledby="press-title">
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 clamp(18px,4vw,56px)", textAlign: "center" }}>
          <p id="press-title" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#8B8073", textTransform: "uppercase", margin: "0 0 26px" }}>As seen in</p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "clamp(28px,5vw,64px)" }}>
            {["Press mention", "Press mention", "Press mention", "Press mention"].map((placeholder, i) => (
              <span key={i} aria-hidden="true" style={{ fontFamily: "'Cormorant Garamond',serif", fontStyle: "italic", fontSize: "clamp(18px,2.2vw,26px)", color: "#5A544A", letterSpacing: ".02em" }}>{placeholder}</span>
            ))}
            <span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0,0,0,0)" }}>Press logos coming soon</span>
          </div>
        </div>
      </Reveal>

      {/* IG GRID */}
      <Reveal style={{ padding: "0 0 clamp(70px,10vh,130px)" }} aria-labelledby="ig-title">
        <div style={{ maxWidth: "1180px", margin: "0 auto 34px", padding: "0 clamp(18px,4vw,56px)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}>
          <h2 id="ig-title" style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(28px,3.6vw,44px)", margin: 0, color: "#F4EEE3" }}>@sablefire</h2>
          <Link to="/gallery" style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", padding: "10px 0" }}>Open gallery →</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(clamp(140px,20vw,220px),1fr))", gap: "6px", padding: "0 clamp(18px,4vw,56px)", maxWidth: "1180px", margin: "0 auto" }}>
          {IG.map((t, i) => (
            <div key={i} style={{ aspectRatio: 1, overflow: "hidden", background: "#15100D", border: "1px solid rgba(201,162,74,.12)" }}>
              <img src={t.img} srcSet={t.srcSet} sizes="(max-width: 700px) 46vw, 220px" width="520" height="520" loading="lazy" decoding="async" alt={t.alt} className="sf-tile-zoom" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
