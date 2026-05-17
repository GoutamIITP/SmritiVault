import React, { useEffect, useState } from "react";
import { useApp } from "../store/AppContext";
import { getEmoji, formatDate, timeAgo } from "../utils";

export default function History() {
  const { items, loading, fetchAllItems, checkApiHealth } = useApp();
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    checkApiHealth().then((ok) => { if (ok) fetchAllItems(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let filtered = items.filter((item) =>
    !filter.trim() ||
    item.item_name.toLowerCase().includes(filter.toLowerCase()) ||
    item.location.toLowerCase().includes(filter.toLowerCase()) ||
    (item.note || "").toLowerCase().includes(filter.toLowerCase())
  );

  if (sortBy === "newest") filtered = [...filtered].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  if (sortBy === "oldest") filtered = [...filtered].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  if (sortBy === "name")   filtered = [...filtered].sort((a, b) => a.item_name.localeCompare(b.item_name));

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>
      <div style={{ marginBottom: 28, animation: "fadeUp .4s ease both" }}>
        <h1 style={{ fontWeight: 700, fontSize: "1.6rem", marginBottom: 4 }}>
          Memory <span style={{ color: "var(--cobalt)" }}>History</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
          Complete log of all saved items and their locations.
        </p>
      </div>

      {/* Controls */}
      <div style={{
        display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap",
        animation: "fadeUp .4s .06s ease both", opacity: 0, animationFillMode: "forwards",
      }}>
        <input
          className="sv-input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search history…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <select
          className="sv-input"
          style={{ width: "auto", cursor: "pointer" }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Name A–Z</option>
        </select>
        <button
          className="sv-btn sv-btn-ghost"
          onClick={fetchAllItems}
          style={{ fontSize: "0.82rem" }}
        >
          🔄 Refresh
        </button>
      </div>

      {/* Count */}
      <div style={{ marginBottom: 14, fontFamily: "var(--mono)", fontSize: "0.72rem", color: "var(--muted)" }}>
        {filtered.length} record{filtered.length !== 1 ? "s" : ""}
      </div>

      {/* Table */}
      <div className="sv-card" style={{ overflow: "hidden", animation: "fadeUp .4s .1s ease both", opacity: 0, animationFillMode: "forwards" }}>
        {loading ? (
          <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: 56, borderRadius: 8 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "var(--muted)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <div style={{ fontFamily: "var(--mono)", fontSize: "0.82rem" }}>
              {filter ? "No records match your search." : "No items logged yet."}
            </div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Item", "Location", "Note", "Type", "Saved"].map((h) => (
                  <th key={h} style={{
                    padding: "10px 16px",
                    textAlign: "left",
                    fontFamily: "var(--mono)",
                    fontSize: "0.65rem",
                    letterSpacing: "1.5px",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                    fontWeight: 500,
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => (
                <tr
                  key={item._id || i}
                  style={{
                    borderBottom: "1px solid var(--border)",
                    animationName: "fadeUp",
                    animationDuration: "0.3s",
                    animationDelay: `${i * 0.02}s`,
                    animationFillMode: "both",
                    transition: "background .15s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--surface2)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 18 }}>{getEmoji(item.item_name)}</span>
                      <span style={{ fontWeight: 600, textTransform: "capitalize", fontSize: "0.9rem" }}>
                        {item.item_name}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontFamily: "var(--mono)", fontSize: "0.78rem", color: "var(--jade)" }}>
                      📍 {item.location}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontFamily: "var(--mono)", fontSize: "0.72rem", color: "var(--muted)" }}>
                      {item.note || "—"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{
                      fontFamily: "var(--mono)", fontSize: "0.65rem",
                      padding: "2px 8px", borderRadius: 100,
                      background: item.log_type === "ai" ? "var(--ember-dim)" : "var(--cobalt-dim)",
                      color: item.log_type === "ai" ? "var(--ember)" : "var(--cobalt)",
                      border: `1px solid ${item.log_type === "ai" ? "rgba(249,115,22,.2)" : "rgba(59,130,246,.2)"}`,
                    }}>
                      {item.log_type || "manual"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontFamily: "var(--mono)", fontSize: "0.7rem", color: "var(--muted)" }}>
                      <div>{timeAgo(item.timestamp)}</div>
                      <div style={{ fontSize: "0.62rem", opacity: 0.6 }}>{formatDate(item.timestamp)}</div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
