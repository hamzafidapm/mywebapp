import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { api } from "../api";
import { SLOTS, PARTY_SIZES } from "../data/reservations";
import Spinner from "../components/Spinner";

function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" });
}

function field(err) {
  return { width: "100%", minHeight: "52px", background: "#0E0C0B", border: `1px solid ${err ? "#C6522A" : "rgba(201,162,74,.24)"}`, color: "#EDE6DA", padding: "0 16px", fontSize: "15px", borderRadius: "2px", transition: "border-color .3s" };
}
function chip(active, disabled) {
  return {
    minHeight: "48px", padding: "0 14px", background: active ? "#C6522A" : "transparent",
    border: `1px solid ${active ? "#C6522A" : "rgba(201,162,74,.24)"}`, color: disabled ? "#5A544A" : active ? "#FFFFFF" : "#C9C0B2",
    fontFamily: "'IBM Plex Mono',monospace", fontSize: "12px", letterSpacing: ".08em", cursor: disabled ? "not-allowed" : "pointer",
    borderRadius: "2px", transition: "all .3s cubic-bezier(.2,.8,.2,1)", opacity: disabled ? 0.45 : 1
  };
}

const label = { display: "block", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".24em", color: "#9C9285", textTransform: "uppercase", marginBottom: "10px" };
const h2Style = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 400, fontSize: "27px", margin: "0 0 26px", color: "#F4EEE3" };

function ManageReservation({ onBackToBooking }) {
  const [refId, setRefId] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | looking | found | notfound | cancelling | cancelled
  const [reservation, setReservation] = useState(null);
  const [error, setError] = useState("");

  const lookup = async (e) => {
    e.preventDefault();
    if (!refId.trim() || !email.trim()) return setError("Enter both your confirmation number and email.");
    setStatus("looking");
    setError("");
    try {
      const { reservation: found } = await api.lookupReservation(refId.trim(), email.trim());
      setReservation(found);
      setStatus("found");
    } catch (err) {
      setError(err.message || "We couldn't find that reservation.");
      setStatus("notfound");
    }
  };

  const cancel = async () => {
    setStatus("cancelling");
    setError("");
    try {
      const { reservation: updated } = await api.cancelReservationByReference(reservation.id, email.trim());
      setReservation(updated);
      setStatus("cancelled");
    } catch (err) {
      setError(err.message || "Couldn't cancel that reservation — please try again.");
      setStatus("found");
    }
  };

  return (
    <div>
      <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: "0 0 14px" }}>Manage a reservation</p>
      <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(34px,5.4vw,58px)", lineHeight: 1, margin: "0 0 30px", color: "#F4EEE3" }}>Find your booking</h1>

      <div style={{ border: "1px solid rgba(201,162,74,.16)", background: "#12100E", padding: "clamp(22px,4vw,40px)" }}>
        {(status === "idle" || status === "looking" || status === "notfound") && (
          <form onSubmit={lookup}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "14px", marginBottom: "20px" }}>
              <div>
                <label htmlFor="mref" style={label}>Confirmation number</label>
                <input id="mref" type="text" autoComplete="off" value={refId} onChange={(e) => setRefId(e.target.value)} placeholder="e.g. cmg7x..." style={field(false)} required />
              </div>
              <div>
                <label htmlFor="memail" style={label}>Email used to book</label>
                <input id="memail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={field(false)} required />
              </div>
            </div>
            {error && <p role="alert" style={{ color: "#E27A55", fontSize: "13.5px", margin: "0 0 20px" }}>{error}</p>}
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button type="button" onClick={onBackToBooking} className="sf-ghost-btn" style={{ minHeight: "52px", padding: "0 26px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" }}>Back to booking</button>
              <button type="submit" disabled={status === "looking"} aria-busy={status === "looking"} className="sf-btn-primary" style={{ flex: 1, minWidth: "160px", minHeight: "52px", padding: "0 26px", background: "#C6522A", border: "none", color: "#FFFFFF", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: status === "looking" ? "wait" : "pointer", borderRadius: "2px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                {status === "looking" && <Spinner size={14} />}
                {status === "looking" ? "Searching…" : "Find reservation"}
              </button>
            </div>
          </form>
        )}

        {(status === "found" || status === "cancelling") && reservation && (
          <div style={{ animation: "sfRise .4s cubic-bezier(.2,.8,.2,1) both" }}>
            <h2 style={h2Style}>Here's what we have</h2>
            <div style={{ padding: "20px", border: "1px dashed rgba(201,162,74,.26)", fontFamily: "'IBM Plex Mono',monospace", fontSize: "12px", letterSpacing: ".1em", color: "#C9A24A", lineHeight: 2.2, marginBottom: "24px" }}>
              <div>DATE — {fmtDate(reservation.date)} · {reservation.timeSlot}pm</div>
              <div>PARTY — {reservation.partySize} guests</div>
              <div>NAME — {reservation.customerName}</div>
              <div>STATUS — {reservation.status}</div>
            </div>
            {reservation.status === "CANCELLED" ? (
              <p style={{ color: "#8B8073", fontSize: "14px" }}>This reservation is already cancelled.</p>
            ) : (
              <>
                <p style={{ fontSize: "14px", color: "#A79C8D", margin: "0 0 20px" }}>Cancelling can't be undone. We'll release your table for that slot.</p>
                {error && <p role="alert" style={{ color: "#E27A55", fontSize: "13.5px", margin: "0 0 20px" }}>{error}</p>}
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <button type="button" onClick={onBackToBooking} className="sf-ghost-btn" style={{ minHeight: "52px", padding: "0 26px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" }}>Never mind</button>
                  <button type="button" onClick={cancel} disabled={status === "cancelling"} aria-busy={status === "cancelling"} style={{ flex: 1, minWidth: "160px", minHeight: "52px", padding: "0 26px", background: "transparent", border: "1px solid #C6522A", color: "#E27A55", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: status === "cancelling" ? "wait" : "pointer", borderRadius: "2px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                    {status === "cancelling" && <Spinner size={14} />}
                    {status === "cancelling" ? "Cancelling…" : "Cancel this reservation"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {status === "cancelled" && (
          <div style={{ textAlign: "center", animation: "sfRise .4s cubic-bezier(.2,.8,.2,1) both" }}>
            <h2 style={h2Style}>Reservation cancelled.</h2>
            <p style={{ fontSize: "14px", color: "#A79C8D", margin: "0 0 24px" }}>Your table for {fmtDate(reservation.date)} at {reservation.timeSlot}pm has been released.</p>
            <button type="button" onClick={onBackToBooking} className="sf-ghost-btn" style={{ minHeight: "50px", padding: "0 28px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" }}>Book a new table</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Reservations() {
  const [mode, setMode] = useState("book"); // book | manage
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [form, setForm] = useState({ date: "", time: "", party: "", name: "", email: "", phone: "", notes: "" });

  const setF = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (!form.date) { setAvailability(null); return; }
    let cancelled = false;
    api.getAvailability(form.date)
      .then((data) => { if (!cancelled) setAvailability(data); })
      .catch(() => { if (!cancelled) setAvailability(null); });
    return () => { cancelled = true; };
  }, [form.date]);

  const slotMeta = useMemo(() => {
    const map = {};
    (availability?.slots || []).forEach((s) => { map[s.slot] = s; });
    return map;
  }, [availability]);

  const summary = {
    date: form.date ? new Date(form.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" }) : "—",
    time: form.time ? form.time + "pm" : "—",
    party: (form.party || "—") + " guests",
    name: form.name || "—",
    email: form.email || "your inbox"
  };

  const next = async () => {
    if (step === 1) {
      if (!form.date || !form.time) return setError("Pick a date and a time slot to continue.");
      setError("");
      return setStep(2);
    }
    if (step === 2) {
      if (!form.party) return setError("How many are joining?");
      if (!form.name.trim()) return setError("We need a name for the table.");
      if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError("That email doesn't look right.");
      setError("");
      return setStep(3);
    }
    setSubmitting(true);
    setError("");
    try {
      const { reservation } = await api.createReservation({
        customerName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        date: form.date,
        timeSlot: form.time,
        partySize: Number(form.party),
        specialRequests: form.notes.trim() || undefined
      });
      setBooked(reservation);
    } catch (err) {
      setError(err.message || "Something went wrong — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const back = () => { setError(""); setStep((s) => Math.max(1, s - 1)); };
  const reset = () => {
    setBooked(null); setStep(1); setError("");
    setForm({ date: "", time: "", party: "", name: "", email: "", phone: "", notes: "" });
  };

  const nextLabel = submitting ? "Booking…" : step === 3 ? "Confirm reservation" : "Continue";

  return (
    <div style={{ padding: "clamp(120px,16vh,180px) clamp(18px,4vw,56px) clamp(70px,10vh,120px)", maxWidth: "780px", margin: "0 auto" }}>
      <Helmet>
        <title>Reservations | Sablefire — Book the Hearth, Seattle</title>
        <meta name="description" content="Book a table at Sablefire, wood-fired Mediterranean in Pioneer Square, Seattle." />
        <link rel="canonical" href="https://sablefire.com/reservations" />
      </Helmet>

      {mode === "manage" ? (
        <ManageReservation onBackToBooking={() => setMode("book")} />
      ) : !booked ? (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "14px" }}>
            <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".38em", color: "#C6864A", textTransform: "uppercase", margin: 0 }}>Reservations</p>
            <button type="button" onClick={() => setMode("manage")} style={{ background: "none", border: "none", padding: 0, color: "#E3C173", fontSize: "12.5px", textDecoration: "underline", cursor: "pointer" }}>Already booked? Manage or cancel</button>
          </div>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(38px,6vw,74px)", lineHeight: 1, margin: "0 0 40px", color: "#F4EEE3" }}>Book the hearth</h1>

          <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
            {["Date & time", "Guests", "Details"].map((lab, i) => {
              const n = i + 1;
              return (
                <div key={lab} style={{ flex: 1 }}>
                  <div style={{ height: "2px", background: step >= n ? "#C6522A" : "rgba(201,162,74,.2)", transition: "background .5s ease" }} />
                  <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "10px", letterSpacing: ".2em", textTransform: "uppercase", color: step >= n ? "#C6864A" : "#8B8073", margin: "10px 0 0", transition: "color .5s" }}>{lab}</p>
                </div>
              );
            })}
          </div>

          <div style={{ border: "1px solid rgba(201,162,74,.16)", background: "#12100E", padding: "clamp(22px,4vw,40px)", marginTop: "26px" }}>
            {step === 1 && (
              <div style={{ animation: "sfRise .45s cubic-bezier(.2,.8,.2,1) both" }}>
                <h2 style={h2Style}>When are you joining us?</h2>
                <label htmlFor="rdate" style={label}>Date</label>
                <input id="rdate" type="date" min={todayISO()} value={form.date} onChange={setF("date")} style={{ ...field(false), colorScheme: "dark", marginBottom: "28px" }} />
                <p id="rtime-label" style={label}>Time</p>
                <div role="group" aria-labelledby="rtime-label" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(94px,1fr))", gap: "8px" }}>
                  {SLOTS.map((t) => {
                    const meta = slotMeta[t];
                    const full = meta?.full;
                    return (
                      <button key={t} type="button" disabled={full} aria-pressed={form.time === t} aria-label={full ? `${t} pm — fully booked` : `${t} pm`} onClick={() => { setForm((f) => ({ ...f, time: t })); setError(""); }} style={chip(form.time === t, full)}>
                        {t}{full ? " · full" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div style={{ animation: "sfRise .45s cubic-bezier(.2,.8,.2,1) both" }}>
                <h2 style={h2Style}>Who's at the table?</h2>
                <p id="rparty-label" style={label}>Party size</p>
                <div role="group" aria-labelledby="rparty-label" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(60px,1fr))", gap: "8px", marginBottom: "28px" }}>
                  {PARTY_SIZES.map((p) => (
                    <button key={p} type="button" aria-pressed={form.party === String(p)} aria-label={p === 8 ? "8 or more guests" : `${p} guests`} onClick={() => { setForm((f) => ({ ...f, party: String(p) })); setError(""); }} style={chip(form.party === String(p))}>
                      {p === 8 ? "8+" : p}
                    </button>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "14px" }}>
                  <div>
                    <label htmlFor="rname" style={label}>Name</label>
                    <input id="rname" type="text" value={form.name} onChange={setF("name")} placeholder="Full name" style={field(false)} />
                  </div>
                  <div>
                    <label htmlFor="rmail" style={label}>Email</label>
                    <input id="rmail" type="email" value={form.email} onChange={setF("email")} placeholder="you@example.com" style={field(false)} />
                  </div>
                  <div>
                    <label htmlFor="rphone" style={label}>Phone (optional)</label>
                    <input id="rphone" type="tel" value={form.phone} onChange={setF("phone")} placeholder="+1 (206) 555-0142" style={field(false)} />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div style={{ animation: "sfRise .45s cubic-bezier(.2,.8,.2,1) both" }}>
                <h2 style={h2Style}>Anything we should know?</h2>
                <label htmlFor="rnotes" style={label}>Special requests</label>
                <textarea id="rnotes" rows={5} value={form.notes} onChange={setF("notes")} placeholder="Allergies, celebrations, seating at the fire counter…" style={{ width: "100%", background: "#0E0C0B", border: "1px solid rgba(201,162,74,.24)", color: "#EDE6DA", padding: "16px", fontSize: "15px", borderRadius: "2px", resize: "vertical" }} />
                <div style={{ marginTop: "26px", padding: "20px", border: "1px dashed rgba(201,162,74,.26)", fontFamily: "'IBM Plex Mono',monospace", fontSize: "11.5px", letterSpacing: ".1em", color: "#B0A596", lineHeight: 2.1 }}>
                  <div>DATE — {summary.date}</div>
                  <div>TIME — {summary.time}</div>
                  <div>PARTY — {summary.party}</div>
                  <div>NAME — {summary.name}</div>
                </div>
              </div>
            )}

            {error && <p role="alert" style={{ color: "#E27A55", fontSize: "13.5px", margin: "20px 0 0", animation: "sfRise .3s both" }}>{error}</p>}

            <div style={{ display: "flex", gap: "12px", marginTop: "32px", flexWrap: "wrap" }}>
              {step > 1 && (
                <button type="button" onClick={back} className="sf-ghost-btn" style={{ minHeight: "52px", padding: "0 26px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" }}>Back</button>
              )}
              <button type="button" onClick={next} disabled={submitting} aria-busy={submitting} className="sf-btn-primary" style={{ flex: 1, minWidth: "180px", minHeight: "52px", padding: "0 26px", background: "#C6522A", border: "none", color: "#FFFFFF", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: submitting ? "wait" : "pointer", borderRadius: "2px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                {submitting && <Spinner size={14} />}
                {nextLabel}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "clamp(30px,8vh,70px) 0", animation: "sfRise .6s cubic-bezier(.2,.8,.2,1) both" }}>
          <div style={{ width: "96px", height: "96px", margin: "0 auto 32px", borderRadius: "50%", border: "1px solid rgba(227,193,115,.5)", display: "flex", alignItems: "center", justifyContent: "center", animation: "sfPop .7s cubic-bezier(.2,.9,.2,1) both" }}>
            <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><path d="M11 22 L18 29 L31 14" fill="none" stroke="#E3C173" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="46" strokeDashoffset="46" style={{ animation: "sfDraw .6s ease .35s forwards" }} /></svg>
          </div>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, fontSize: "clamp(34px,5.4vw,62px)", margin: "0 0 18px", color: "#F4EEE3" }}>Your table is held.</h1>
          <p style={{ fontSize: "16px", lineHeight: 1.8, color: "#A79C8D", maxWidth: "44ch", margin: "0 auto 34px" }}>We've sent a confirmation to {booked.email}. The fire counter fills first — arrive ten minutes early for a glass of vermouth on us.</p>
          <div style={{ display: "inline-block", textAlign: "left", padding: "24px 32px", border: "1px solid rgba(201,162,74,.22)", fontFamily: "'IBM Plex Mono',monospace", fontSize: "12px", letterSpacing: ".1em", color: "#C9A24A", lineHeight: 2.2 }}>
            <div>{fmtDate(booked.date)} · {booked.timeSlot}pm</div>
            <div>{booked.partySize} guests · {booked.customerName}</div>
          </div>
          <div style={{ marginTop: "28px", padding: "18px 24px", border: "1px dashed rgba(201,162,74,.3)", display: "inline-block" }}>
            <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "9.5px", letterSpacing: ".24em", color: "#8B8073", textTransform: "uppercase", margin: "0 0 8px" }}>Confirmation number</p>
            <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: "15px", letterSpacing: ".04em", color: "#F4EEE3", margin: 0, wordBreak: "break-all" }}>{booked.id}</p>
            <p style={{ fontSize: "12px", color: "#8B8073", margin: "10px 0 0" }}>Save this — you'll need it with your email to manage or cancel later.</p>
          </div>
          <div style={{ marginTop: "40px", display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" onClick={reset} style={{ minHeight: "50px", padding: "0 28px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" }}>Book another</button>
          </div>
        </div>
      )}
    </div>
  );
}
