import React, { useState } from "react";
import { useApp } from "../store/AppContext";
import toast from "react-hot-toast";

export default function AddItem() {
  const { addItem } = useApp();
  const [name, setName]   = useState("");
  const [loc, setLoc]     = useState("");
  const [note, setNote]   = useState("");
  const [loading, setLoading] = useState(false);
  const [resp, setResp]   = useState({ msg: "Fill in the form and click Log Item.", type: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !loc.trim()) {
      toast.error("Item name and location are required!");
      return;
    }
    setLoading(true);
    setResp({ msg: "Saving to SmritiVault…", type: "info" });
    try {
      const data = await addItem(name.trim(), loc.trim(), note.trim());
      setResp({ msg: `✅ "${data.item_name || name}" saved at "${data.location || loc}"`, type: "success" });
      toast.success(`📌 ${name} logged!`);
      setName(""); setLoc(""); setNote("");
    } catch (err) {
      setResp({ msg: `❌ ${err.message}`, type: "error" });
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sv-card" style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: "var(--jade-dim)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 15,
        }}>📌</div>
        <span className="section-label">Log New Item</span>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Item Name */}
        <div style={{ marginBottom: 14 }}>
          <label className="section-label" style={{ display: "block", marginBottom: 6 }}>
            Item Name *
          </label>
          <input
            className="sv-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Keys, Wallet, Passport"
            minLength={2}
            maxLength={50}
          />
        </div>

        {/* Location */}
        <div style={{ marginBottom: 14 }}>
          <label className="section-label" style={{ display: "block", marginBottom: 6 }}>
            Location *
          </label>
          <input
            className="sv-input"
            type="text"
            value={loc}
            onChange={(e) => setLoc(e.target.value)}
            placeholder="e.g. Top drawer, Kitchen counter, Bag side pocket"
            minLength={2}
            maxLength={100}
          />
        </div>

        {/* Note (optional) */}
        <div style={{ marginBottom: 18 }}>
          <label className="section-label" style={{ display: "block", marginBottom: 6 }}>
            Note <span style={{ color: "var(--muted)", textTransform: "none", letterSpacing: 0 }}>(optional)</span>
          </label>
          <textarea
            className="sv-input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Any extra detail, e.g. 'behind the blue folder'"
            maxLength={300}
            style={{ minHeight: 70, resize: "vertical" }}
          />
        </div>

        <button className="sv-btn sv-btn-jade" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading
            ? <><span className="sv-spinner" /> Saving…</>
            : <><span>📌</span> Log Item</>}
        </button>
      </form>

      <div className={`sv-response ${resp.type}`} style={{ marginTop: 14 }}>
        {resp.msg}
      </div>
    </div>
  );
}
