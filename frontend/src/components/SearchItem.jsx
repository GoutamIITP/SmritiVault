import React, { useState } from "react";
import { useApp } from "../store/AppContext";
import { formatDate, getEmoji } from "../utils";
import toast from "react-hot-toast";

export default function SearchItem() {
  const { searchItemByName } = useApp();
  const [name, setName]       = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [resp, setResp]       = useState({ msg: "Enter a name to find where it is.", type: "" });

  async function handleSearch(e) {
    e.preventDefault();
    if (!name.trim()) { toast.error("Enter an item name!"); return; }
    setLoading(true);
    setResult(null);
    setResp({ msg: "Searching SmritiVault…", type: "info" });
    try {
      const data = await searchItemByName(name.trim());
      setResult(data);
      setResp({
        msg: `🎯 Found: "${data.item_name}"\n📍 Location: ${data.location}\n⏰ Saved: ${formatDate(data.timestamp)}${data.note ? `\n📝 Note: ${data.note}` : ""}`,
        type: "success",
      });
      toast.success(`Found ${data.item_name}!`);
    } catch (err) {
      setResp({ msg: `❌ ${err.message}`, type: "error" });
      toast.error(err.message);
      setResult(null);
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
          background: "var(--cobalt-dim)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 15,
        }}>🔍</div>
        <span className="section-label">Search Item</span>
      </div>

      <form onSubmit={handleSearch}>
        <div style={{ marginBottom: 14 }}>
          <label className="section-label" style={{ display: "block", marginBottom: 6 }}>
            Item Name
          </label>
          <input
            className="sv-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What are you looking for?"
          />
        </div>
        <button className="sv-btn sv-btn-cobalt" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading
            ? <><span className="sv-spinner" /> Searching…</>
            : <><span>🔍</span> Find It</>}
        </button>
      </form>

      {/* Result card */}
      {result ? (
        <div style={{
          marginTop: 14,
          padding: "16px",
          background: "var(--surface2)",
          border: "1px solid rgba(0,214,143,.3)",
          borderRadius: 12,
          display: "flex",
          alignItems: "flex-start",
          gap: 14,
          animation: "fadeUp .3s ease both",
        }}>
          <div style={{ fontSize: 32, flexShrink: 0 }}>{getEmoji(result.item_name)}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 4, textTransform: "capitalize" }}>
              {result.item_name}
            </div>
            <div style={{ color: "var(--jade)", fontFamily: "var(--mono)", fontSize: "0.82rem", marginBottom: 4 }}>
              📍 {result.location}
            </div>
            {result.note && (
              <div style={{ color: "var(--text)", fontFamily: "var(--mono)", fontSize: "0.75rem", marginBottom: 4 }}>
                📝 {result.note}
              </div>
            )}
            <div style={{ color: "var(--muted)", fontFamily: "var(--mono)", fontSize: "0.7rem" }}>
              ⏰ {formatDate(result.timestamp)}
              {result.log_type && (
                <span style={{ marginLeft: 8, color: "var(--cobalt)" }}>
                  [{result.log_type}]
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className={`sv-response ${resp.type}`} style={{ marginTop: 14 }}>
          {resp.msg}
        </div>
      )}
    </div>
  );
}
