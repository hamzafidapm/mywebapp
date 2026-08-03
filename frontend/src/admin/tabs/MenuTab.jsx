import { useEffect, useState } from "react";
import { api } from "../../api";

const empty = { category: "starters", name: "", description: "", price: "", imageUrl: "", dietaryTags: "", isAvailable: true };
const inputStyle = { width: "100%", minHeight: "40px", background: "#0E0C0B", border: "1px solid rgba(201,162,74,.24)", color: "#EDE6DA", padding: "0 10px", fontSize: "13px", borderRadius: "2px" };

export default function MenuTab() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setStatus("loading");
    api.adminListMenu().then((d) => { setItems(d.items); setStatus("ready"); }).catch(() => setStatus("error"));
  };
  useEffect(load, []);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({ category: item.category, name: item.name, description: item.description, price: item.price, imageUrl: item.imageUrl || "", dietaryTags: (item.dietaryTags || []).join(", "), isAvailable: item.isAvailable });
  };
  const cancelEdit = () => { setEditingId(null); setForm(empty); setError(""); };

  const save = async () => {
    if (!form.name.trim() || !form.price.trim()) return setError("Name and price are required.");
    setSaving(true);
    setError("");
    const payload = { ...form, dietaryTags: form.dietaryTags.split(",").map((s) => s.trim()).filter(Boolean) };
    try {
      if (editingId) await api.adminUpdateMenuItem(editingId, payload);
      else await api.adminCreateMenuItem(payload);
      cancelEdit();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this menu item?")) return;
    await api.adminDeleteMenuItem(id);
    load();
  };

  return (
    <div>
      <div style={{ border: "1px solid rgba(201,162,74,.16)", padding: "18px", marginBottom: "24px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "10px", alignItems: "end" }}>
        <div>
          <label style={miniLabel}>Category</label>
          <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} style={inputStyle}>
            {["starters", "mains", "desserts", "drinks"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={miniLabel}>Name</label>
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} style={inputStyle} />
        </div>
        <div>
          <label style={miniLabel}>Price</label>
          <input value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} style={inputStyle} />
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={miniLabel}>Description</label>
          <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} style={inputStyle} />
        </div>
        <div>
          <label style={miniLabel}>Image URL</label>
          <input value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} placeholder="https://raw.githubusercontent.com/hamzafidapm/mywebapp/main/frontend/public/images/…" style={inputStyle} />
        </div>
        <div>
          <label style={miniLabel}>Dietary tags (comma sep.)</label>
          <input value={form.dietaryTags} onChange={(e) => setForm((f) => ({ ...f, dietaryTags: e.target.value }))} placeholder="V, GF" style={inputStyle} />
        </div>
        <label style={{ ...miniLabel, display: "flex", alignItems: "center", gap: "8px" }}>
          <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))} /> Available
        </label>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={save} disabled={saving} style={primaryBtn}>{editingId ? "Save changes" : "Add item"}</button>
          {editingId && <button onClick={cancelEdit} style={ghostBtn}>Cancel</button>}
        </div>
        {error && <p style={{ color: "#E27A55", fontSize: "12.5px", gridColumn: "1 / -1", margin: 0 }}>{error}</p>}
      </div>

      {status === "loading" && <p style={{ color: "#8B8073" }}>Loading menu…</p>}
      {status === "error" && <p style={{ color: "#E27A55" }}>Couldn't load menu items.</p>}

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13.5px" }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#9C8B6A", fontFamily: "'IBM Plex Mono',monospace", fontSize: "10.5px", letterSpacing: ".1em", textTransform: "uppercase" }}>
              <th style={{ padding: "10px" }}>Category</th>
              <th style={{ padding: "10px" }}>Name</th>
              <th style={{ padding: "10px" }}>Price</th>
              <th style={{ padding: "10px" }}>Available</th>
              <th style={{ padding: "10px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} style={{ borderTop: "1px solid rgba(201,162,74,.12)" }}>
                <td style={{ padding: "10px" }}>{item.category}</td>
                <td style={{ padding: "10px" }}>{item.name}</td>
                <td style={{ padding: "10px" }}>{item.price}</td>
                <td style={{ padding: "10px" }}>{item.isAvailable ? "Yes" : "No"}</td>
                <td style={{ padding: "10px", display: "flex", gap: "6px" }}>
                  <button onClick={() => startEdit(item)} style={ghostBtn}>Edit</button>
                  <button onClick={() => remove(item.id)} style={{ ...ghostBtn, borderColor: "rgba(226,122,85,.4)", color: "#E27A55" }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const miniLabel = { display: "block", fontFamily: "'IBM Plex Mono',monospace", fontSize: "9.5px", letterSpacing: ".12em", color: "#9C9285", textTransform: "uppercase", marginBottom: "6px" };
const primaryBtn = { minHeight: "40px", padding: "0 16px", background: "#C6522A", border: "none", color: "#FFF3E4", fontSize: "11px", letterSpacing: ".1em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" };
const ghostBtn = { minHeight: "34px", padding: "0 12px", background: "transparent", border: "1px solid rgba(227,193,115,.35)", color: "#E3C173", fontSize: "11px", letterSpacing: ".08em", textTransform: "uppercase", cursor: "pointer", borderRadius: "2px" };
