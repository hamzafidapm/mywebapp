import { useEffect, useRef } from "react";

export default function EmberField() {
  const hostRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const host = hostRef.current;
      if (!host || host.childElementCount > 26) return;
      const s = document.createElement("span");
      const size = 2 + Math.random() * 3;
      s.style.cssText =
        "position:absolute;bottom:-10px;left:" + (10 + Math.random() * 80) + "%;width:" + size + "px;height:" + size +
        "px;border-radius:50%;background:" + (Math.random() > 0.5 ? "#E3C173" : "#C6522A") +
        ";filter:blur(.5px);animation:sfEmber " + (4 + Math.random() * 4) + "s linear forwards";
      host.appendChild(s);
      setTimeout(() => s.remove(), 8500);
    }, 420);
    return () => clearInterval(timer);
  }, []);

  return <div ref={hostRef} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }} />;
}
