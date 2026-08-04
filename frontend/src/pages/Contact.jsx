import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { api } from "../api";
import Spinner from "../components/Spinner";

function field(err) {
  return { width: "100%", minHeight: "52px", background: "#0E0C0B", border: `1px solid ${err ? "#C6522A" : "rgba(201,162,74,.24)"}`, color: "#EDE6DA", padding: "14px 16px", fontSize: "15px", borderRadius: "2px", transition: "border-color .3s" };
}
const label = { display: "block", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".24em", color: "#9C9285", textTransform: "uppercase", marginBottom: "10px" };

export default function Contact() {
  const [contact, setContact] = useState({ name: "", email: "", msg: "" });
  const [cErr, setCErr] = useState({});
  const [contactSent, setContactSent] = useState(false);
  const [sending, setSending] = useState(false);

  const [review, setReview] = useState({ customerName: "", rating: 5, comment: "" });
  const [rErr, setRErr] = useState("");
  const [reviewSent, setReviewSent] = useState(false);
  const [reviewSending, setReviewSending] = useState(false);

  const setC = (k) => (e) => {
    setContact((c) => ({ ...c, [k]: e.target.value }));
    setCErr((c) => ({ ...c, [k]: "" }));
  };

  const sendContact = async () => {
    const errs = {};
    if (!contact.name.trim()) errs.name = "Please tell us your name.";
    if (!/^\S+@\S+\.\S+$/.test(contact.email)) errs.email = "Enter a valid email so we can reply.";
    if (contact.msg.trim().length < 8) errs.msg = "A little more detail, please.";
    if (Object.keys(errs).length) return setCErr(errs);

    setSending(true);
    setCErr({});
    try {
      await api.submitContact({ name: contact.name.trim(), email: contact.email.trim(), message: contact.msg.trim() });
      setContactSent(true);
      setContact({ name: "", email: "", msg: "" });
    } catch (err) {
      setCErr({ msg: err.message || "Something went wrong — please try again." });
    } finally {
      setSending(false);
    }
  };

  const sendReview = async () => {
    if (!review.customerName.trim() || review.comment.trim().length < 8) {
      return setRErr("Add your name and a few words about your visit.");
    }
    setReviewSending(true);
    setRErr("");
    try {
      await api.submitReview({ customerName: review.customerName.trim(), rating: Number(review.rating), comment: review.comment.trim() });
      setReviewSent(true);
      setReview({ customerName: "", rating: 5, comment: "" });
    } catch (err) {
      setRErr(err.message || "Something went wrong — please try again.");
    } finally {
      setReviewSending(false);
    }
  };

  return (
    <div style={{ padding: "clamp(120px,16vh,180px) clamp(18px,4vw,56px) clamp(70px,10vh,120px)", maxWidth: "1180px", margin: "0 auto" }}>
      <Helmet>
        <title>Visit &amp; Contact | Sablefire — Pioneer Square, Seattle</title>
        <meta name="description" content="Hours, directions, and contact details for Sablefire at 114 S Jackson St, Pioneer Square, Seattle." />
        <link rel="canonical" href="https://sablefire.com/contact" />
      </Helmet>

      <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Visit</p>
      <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(40px,7vw,90px)", lineHeight: 1, margin: "0 0 46px", color: "#F4EEE3" }}>114 S Jackson St</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: "clamp(28px,4vw,56px)" }}>
        <div>
          <img
            src="https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/terrace-md.jpg" srcSet="https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/terrace-sm.jpg 520w, https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/terrace-md.jpg 900w, https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/terrace.jpg 1600w"
            sizes="(max-width: 700px) 92vw, 560px" width="900" height="600" loading="lazy" decoding="async"
            alt="Sablefire's garden terrace at blue hour with string lights above stone tables"
            style={{ width: "100%", height: "clamp(200px,26vw,300px)", objectFit: "cover", display: "block", border: "1px solid rgba(201,162,74,.18)", borderRadius: "2px", marginBottom: "22px" }}
          />
          <div style={{ border: "1px solid rgba(201,162,74,.18)", overflow: "hidden", borderRadius: "2px", filter: "grayscale(.5) contrast(1.1) brightness(.85)" }}>
            <iframe
              title="Map showing Sablefire at 114 South Jackson Street, Pioneer Square, Seattle"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-122.3395%2C47.5965%2C-122.3265%2C47.6025&layer=mapnik&marker=47.5995%2C-122.3331"
              style={{ width: "100%", height: "320px", border: 0, display: "block" }}
              loading="lazy"
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "28px", marginTop: "34px" }}>
            <div>
              <h2 style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".28em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px", fontWeight: 500 }}>Hours</h2>
              <p style={{ fontSize: "14.5px", lineHeight: 2, color: "#A79C8D", margin: 0 }}>Tue–Thu 5:00pm – 10:00pm<br />Fri–Sat 4:30pm – 11:30pm<br />Sunday 4:30pm – 9:00pm<br />Monday — hearth rests</p>
            </div>
            <div>
              <h2 style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".28em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px", fontWeight: 500 }}>Reach us</h2>
              <p style={{ fontSize: "14.5px", lineHeight: 2, color: "#A79C8D", margin: 0 }}>
                <a href="tel:+12065550142">+1 (206) 555-0142</a><br />
                <a href="mailto:hello@sablefire.com">hello@sablefire.com</a><br />
                <a href="https://instagram.com">Instagram</a> · <a href="https://wa.me/12065550142">WhatsApp</a>
              </p>
            </div>
          </div>
        </div>

        <div>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 400, fontSize: "29px", margin: "0 0 24px", color: "#F4EEE3" }}>Send a note</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label htmlFor="cname" style={label}>Name</label>
              <input id="cname" type="text" value={contact.name} onChange={setC("name")} style={field(cErr.name)} />
              {cErr.name && <p role="alert" style={{ color: "#E27A55", fontSize: "12.5px", margin: "8px 0 0", animation: "sfRise .3s both" }}>{cErr.name}</p>}
            </div>
            <div>
              <label htmlFor="cmail" style={label}>Email</label>
              <input id="cmail" type="email" value={contact.email} onChange={setC("email")} style={field(cErr.email)} />
              {cErr.email && <p role="alert" style={{ color: "#E27A55", fontSize: "12.5px", margin: "8px 0 0", animation: "sfRise .3s both" }}>{cErr.email}</p>}
            </div>
            <div>
              <label htmlFor="cmsg" style={label}>Message</label>
              <textarea id="cmsg" rows={5} value={contact.msg} onChange={setC("msg")} style={{ ...field(cErr.msg), resize: "vertical", minHeight: "120px" }} />
              {cErr.msg && <p role="alert" style={{ color: "#E27A55", fontSize: "12.5px", margin: "8px 0 0", animation: "sfRise .3s both" }}>{cErr.msg}</p>}
            </div>
            <button type="button" onClick={sendContact} disabled={sending} aria-busy={sending} className="sf-btn-primary" style={{ minHeight: "54px", background: "#C6522A", border: "none", color: "#FFFFFF", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase", cursor: sending ? "wait" : "pointer", borderRadius: "2px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
              {sending && <Spinner size={14} />}
              {sending ? "Sending…" : contactSent ? "Sent" : "Send message"}
            </button>
            {contactSent && <p style={{ color: "#8FBF8A", fontSize: "13.5px", margin: 0, animation: "sfRise .4s both" }}>Thank you — we reply within one service.</p>}
          </div>

          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 400, fontSize: "24px", margin: "48px 0 20px", color: "#F4EEE3" }}>Leave a review</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label htmlFor="revname" style={label}>Name</label>
              <input id="revname" type="text" value={review.customerName} onChange={(e) => setReview((r) => ({ ...r, customerName: e.target.value }))} style={field(false)} />
            </div>
            <div>
              <label htmlFor="revrating" style={label}>Rating</label>
              <select id="revrating" value={review.rating} onChange={(e) => setReview((r) => ({ ...r, rating: e.target.value }))} style={{ ...field(false), appearance: "auto" }}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {n === 1 ? "star" : "stars"}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="revmsg" style={label}>Your experience</label>
              <textarea id="revmsg" rows={4} value={review.comment} onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))} style={{ ...field(false), resize: "vertical", minHeight: "96px" }} />
            </div>
            {rErr && <p role="alert" style={{ color: "#E27A55", fontSize: "12.5px", margin: 0 }}>{rErr}</p>}
            <button type="button" onClick={sendReview} disabled={reviewSending} aria-busy={reviewSending} className="sf-btn-outline" style={{ minHeight: "50px", background: "transparent", border: "1px solid rgba(227,193,115,.42)", color: "#E3C173", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: reviewSending ? "wait" : "pointer", borderRadius: "2px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
              {reviewSending && <Spinner size={14} />}
              {reviewSending ? "Sending…" : reviewSent ? "Submitted" : "Submit review"}
            </button>
            {reviewSent && <p style={{ color: "#8FBF8A", fontSize: "13.5px", margin: 0, animation: "sfRise .4s both" }}>Thanks — your review is awaiting approval.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
