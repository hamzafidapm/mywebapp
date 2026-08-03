import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ScrollProgress from "./ScrollProgress";
import Nav from "./Nav";
import MobileDrawer from "./MobileDrawer";
import Footer from "./Footer";
import FloatingActions from "./FloatingActions";

export default function Layout() {
  const navRef = useRef(null);
  const pageRef = useRef(null);
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const el = pageRef.current;
    if (el) {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "sfRise .5s cubic-bezier(.2,.8,.2,1) both";
    }
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div style={{ background: "#0E0C0B", color: "#EDE6DA", fontFamily: "'Jost',system-ui,sans-serif", fontWeight: 300, minHeight: "100vh", overflowX: "hidden", position: "relative" }}>
      <ScrollProgress navRef={navRef} />
      <Nav navRef={navRef} onToggleDrawer={() => setDrawer((d) => !d)} />
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />

      <main ref={pageRef} style={{ animation: "sfFade .6s ease both" }}>
        <Outlet />
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}
