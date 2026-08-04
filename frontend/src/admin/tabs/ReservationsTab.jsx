import { useEffect, useState } from "react";
import { api } from "../../api";

const STATUS_COLOR = { PENDING: "#C6864A", CONFIRMED: "#8FBF8A", CANCELLED: "#E27A55" };

export default function ReservationsTab() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setStatus("loading");
    api.adminListReservations()
      .then((d) => { setRows(d.reservations); setStatus("ready"); })
      .catch(() => setStatus("error"));
  };

  useEffect(load, []);

  const setStatusFor = async (id, next) => {
    setBusyId(id);
    try {
      await api.adminSetReservationStatus(id, next);
      load();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (status === "loading") return <p style={{ color: "#8B8073" }}>Loading reservations…</p>;
  if (status === "error") return <p style={{ color: "#E27A55" }}>Couldn't load reservations.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13.5px" }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#9C8B6A", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10.5px", letterSpacing: ".1em", textTransform: "uppercase" }}>
            <th style={{ padding: "10px" }}>Date</th>
            <th style={{ padding: "10px" }}>Time</th>
            <th style={{ padding: "10px" }}>Guest</th>
            <th style={{ padding: "10px" }}>Party</th>
            <th style={{ padding: "10px" }}>Status</th>
            <th style={{ padding: "10px" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} style={{ borderTop: "1px solid rgba(201,162,74,.12)" }}>
              <td style={{ padding: "10px" }}>{new Date(r.date).toLocaleDateString()}</td>
              <td style={{ padding: "10px" }}>{r.timeSlot}</td>
              <td style={{ padding: "10px" }}>{r.customerName}<br /><span style={{ color: "#8B8073", fontSize: "12px" }}>{r.email}</span></td>
              <td style={{ padding: "10px" }}>{r.partySize}</td>
              <td style={{ padding: "10px", color: STATUS_COLOR[r.status] }}>{r.status}</td>
              <td style={{ padding: "10px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {r.status !== "CONFIRMED" && (
                  <button disabled={busyId === r.id} onClick={() => setStatusFor(r.id, "CONFIRMED")} style={btnStyle}>Confirm</button>
                )}
                {r.status !== "CANCELLED" && (
                  <button disabled={busyId === r.id} onClick={() => setStatusFor(r.id, "CANCELLED")} style={{ ...btnStyle, borderColor: "rgba(226,122,85,.4)", color: "#E27A55" }}>Cancel</button>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={6} style={{ padding: "20px", color: "#8B8073" }}>No reservations yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

const btnStyle = { minHeight: "34px", padding: "0 12px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "11px", letterSpacing: ".08em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" };
