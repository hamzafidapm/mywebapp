import { useEffect, useState } from "react";
import { api } from "../../api";

export default function ReviewsTab() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setStatus("loading");
    api.adminListReviews().then((d) => { setRows(d.reviews); setStatus("ready"); }).catch(() => setStatus("error"));
  };
  useEffect(load, []);

  const setApproved = async (id, approved) => {
    setBusyId(id);
    try {
      await api.adminSetReviewApproval(id, approved);
      load();
    } finally {
      setBusyId(null);
    }
  };

  if (status === "loading") return <p style={{ color: "#8B8073" }}>Loading reviews…</p>;
  if (status === "error") return <p style={{ color: "#E27A55" }}>Couldn't load reviews.</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {rows.map((r) => (
        <div key={r.id} style={{ border: "1px solid rgba(201,162,74,.16)", padding: "16px", display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
          <div style={{ maxWidth: "560px" }}>
            <p style={{ margin: "0 0 6px", color: "#F4EEE3" }}>{r.customerName} — {r.rating}★ {r.isApproved ? <span style={{ color: "#8FBF8A" }}>(approved)</span> : <span style={{ color: "#C6864A" }}>(pending)</span>}</p>
            <p style={{ margin: 0, color: "#948A7C", fontSize: "13.5px" }}>{r.comment}</p>
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
            {!r.isApproved && <button disabled={busyId === r.id} onClick={() => setApproved(r.id, true)} style={ghostBtn}>Approve</button>}
            {r.isApproved && <button disabled={busyId === r.id} onClick={() => setApproved(r.id, false)} style={{ ...ghostBtn, borderColor: "rgba(226,122,85,.4)", color: "#E27A55" }}>Unapprove</button>}
          </div>
        </div>
      ))}
      {rows.length === 0 && <p style={{ color: "#8B8073" }}>No reviews yet.</p>}
    </div>
  );
}

const ghostBtn = { minHeight: "34px", padding: "0 12px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "11px", letterSpacing: ".08em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" };
