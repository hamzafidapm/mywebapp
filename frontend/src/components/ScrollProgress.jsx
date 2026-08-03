import { useEffect, useRef } from "react";

export default function ScrollProgress({ navRef }) {
  const barRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const paint = () => {
      ticking = false;
      const y = window.scrollY || 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
      const n = navRef.current;
      if (n) {
        const solid = y > 40;
        n.style.background = solid ? "rgba(11,10,9,.92)" : "transparent";
        n.style.backdropFilter = solid ? "blur(14px)" : "none";
        n.style.borderBottomColor = solid ? "rgba(201,162,74,.16)" : "transparent";
        n.style.paddingTop = solid ? "12px" : "18px";
        n.style.paddingBottom = solid ? "12px" : "18px";
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [navRef]);

  return (
    <div
      ref={barRef}
      style={{ position: "fixed", top: 0, left: 0, height: "2px", width: "0%", background: "linear-gradient(90deg,#C6522A,#E3C173)", zIndex: 120, transition: "width .08s linear" }}
    />
  );
}
