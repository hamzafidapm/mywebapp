export default function Lightbox({ item, onClose }) {
  if (!item) return null;
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(8,7,6,.94)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(16px,5vw,60px)", animation: "sfFade .3s ease both", cursor: "zoom-out" }}
    >
      <figure style={{ margin: 0, maxWidth: "920px", width: "100%", animation: "sfPop .45s cubic-bezier(.2,.9,.2,1) both" }}>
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
