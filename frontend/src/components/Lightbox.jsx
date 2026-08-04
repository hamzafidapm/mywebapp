import { useEffect, useRef } from "react";

export default function Lightbox({ item, onClose }) {
  const closeBtnRef = useRef(null);
  const previouslyFocused = useRef(null);

  useEffect(() => {
    if (!item) return;
    previouslyFocused.current = document.activeElement;
    closeBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocused.current?.focus?.();
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(8,7,6,.94)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(16px,5vw,60px)", animation: "sfFade .3s ease both", cursor: "zoom-out" }}
    >
      <button
        type="button"
        ref={closeBtnRef}
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Close image"
        style={{ position: "absolute", top: "clamp(14px,3vw,28px)", right: "clamp(14px,3vw,28px)", width: "46px", height: "46px", background: "rgba(14,12,11,.7)", border: "1px solid rgba(201,162,74,.35)", color: "#E3C173", fontSize: "20px", cursor: "pointer", borderRadius: "2px", zIndex: 1 }}
      >
        ×
      </button>
      <figure onClick={(e) => e.stopPropagation()} style={{ margin: 0, maxWidth: "920px", width: "100%", animation: "sfPop .45s cubic-bezier(.2,.9,.2,1) both", cursor: "default" }}>
        <div
          role="img"
          aria-label={item.alt}
          style={{ width: "100%", height: "76vh", backgroundImage: `url(${item.full})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundColor: "#15100D", border: "1px solid rgba(201,162,74,.22)" }}
        />
        <figcaption style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "11px", letterSpacing: ".18em", color: "#9C8B6A", marginTop: "16px", textTransform: "uppercase" }}>
          {item.alt}
        </figcaption>
      </figure>
    </div>
  );
}
