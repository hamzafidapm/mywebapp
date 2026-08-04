import { useEffect, useState } from "react";
import { api } from "../../api";

export default function MessagesTab() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = () => {
    setStatus("loading");
    api.adminListMessages().then((d) => { setRows(d.messages); setStatus("ready"); }).catch(() => setStatus("error"));
  };
  useEffect(load, []);

  const markRead = async (id) => {
    await api.adminMarkMessageRead(id);
    load();
  };

  if (status === "loading") return <p style={{ color: "#8B8073" }}>Loading messages…</p>;
  if (status === "error") return <p style={{ color: "#E27A55" }}>Couldn't load messages.</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {rows.map((m) => (
        <div key={m.id} style={{ border: "1px solid rgba(201,162,74,.16)", padding: "16px", display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", opacity: m.isRead ? 0.6 : 1 }}>
          <div style={{ maxWidth: "560px" }}>
            <p style={{ margin: "0 0 6px", color: "#F4EEE3" }}>{m.name} &lt;{m.email}&gt;</p>
            <p style={{ margin: 0, color: "#948A7C", fontSize: "13.5px" }}>{m.message}</p>
          </div>
          {!m.isRead && <button onClick={() => markRead(m.id)} style={ghostBtn}>Mark read</button>}
        </div>
      ))}
      {rows.length === 0 && <p style={{ color: "#8B8073" }}>No messages yet.</p>}
    </div>
  );
}

const ghostBtn = { minHeight: "34px", padding: "0 12px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "11px", letterSpacing: ".08em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" };
