import React, { useEffect, useState } from "react";
import { useApp } from "../store/AppContext";
import AddItem from "../components/AddItem";
import SearchItem from "../components/SearchItem";
import ItemCard from "../components/ItemCard";

function StatBadge({ label, value, color }) {
  return (
    <div style={{
      background: "var(--surface2)",
      border: `1px solid ${color}33`,
      borderRadius: 10,
      padding: "12px 16px",
      flex: 1,
      minWidth: 100,
    }}>
      <div style={{ fontFamily: "var(--mono)", fontSize: "1.4rem", fontWeight: 700, color }}>
        {value ?? "—"}
      </div>
      <div className="section-label" style={{ marginTop: 2 }}>{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const { items, loading, apiStatus, fetchAllItems, fetchStats, checkApiHealth, stats } = useApp();
  const [filter, setFilter] = useState("");

  useEffect(() => {
    checkApiHealth().then((ok) => {
      if (ok) { fetchAllItems(); fetchStats(); }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = items.filter((item) =>
    !filter.trim() ||
    item.item_name.toLowerCase().includes(filter.toLowerCase()) ||
    item.location.toLowerCase().includes(filter.toLowerCase())
  );

  const isOffline = apiStatus === "offline";

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>

      {/* ── Page heading ── */}
      <div style={{ marginBottom: 28, animation: "fadeUp .4s ease both" }}>
        <h1 style={{ fontWeight: 700, fontSize: "1.6rem", marginBottom: 4, lineHeight: 1.2 }}>
          Smart Memory <span style={{ color: "var(--jade)" }}>Dashboard</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
          Save where you kept things. Never forget again.
        </p>
      </div>

      {/* ── API offline warning ── */}
      {isOffline && (
        <div style={{
          background: "var(--ember-dim)",
          border: "1px solid rgba(249,115,22,.4)",
          borderRadius: 10,
          padding: "12px 16px",
          marginBottom: 20,
          fontFamily: "var(--mono)",
          fontSize: "0.8rem",
          color: "var(--ember)",
          animation: "fadeUp .3s ease both",
        }}>
          ⚠️ Backend API is offline. Make sure the FastAPI server is running on port 8000.
          <br />
          <span style={{ opacity: 0.7 }}>Run: <code>uvicorn main:app --reload</code> inside the backend folder.</span>
        </div>
      )}

      {/* ── Stats strip ── */}
      {stats && (
        <div style={{ display: "flex", gap: 10, marginBottom: 28, flexWrap: "wrap", animation: "fadeUp .4s .05s ease both", opacity: 0, animationFillMode: "forwards" }}>
          <StatBadge label="Total Items"   value={stats.total_items}  color="var(--jade)"   />
          <StatBadge label="Manual Logs"   value={stats.manual_logs}  color="var(--cobalt)" />
          <StatBadge label="AI Detected"   value={stats.ai_logs}      color="var(--ember)"  />
        </div>
      )}

      {/* ── Main grid ── */}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(300px,380px) 1fr", gap: 24, alignItems: "start" }}>

        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ animation: "fadeUp .4s .08s ease both", opacity: 0, animationFillMode: "forwards" }}>
            <AddItem />
          </div>
          <div style={{ animation: "fadeUp .4s .12s ease both", opacity: 0, animationFillMode: "forwards" }}>
            <SearchItem />
          </div>
        </div>

        {/* Right column — Item List */}
        <div style={{ animation: "fadeUp .4s .1s ease both", opacity: 0, animationFillMode: "forwards" }}>
          <div className="sv-card" style={{ padding: 24 }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: "rgba(167,139,250,.12)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 15,
                }}>📋</div>
                <span className="section-label">All Saved Items</span>
                <span style={{
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: 100,
                  padding: "2px 8px",
                  fontFamily: "var(--mono)",
                  fontSize: "0.7rem",
                  color: "var(--jade)",
                }}>{filtered.length}</span>
              </div>
              <button
                onClick={() => { fetchAllItems(); fetchStats(); }}
                className="sv-btn sv-btn-ghost"
                style={{ padding: "6px 14px", fontSize: "0.78rem" }}
              >
                🔄 Refresh
              </button>
            </div>

            {/* Filter */}
            <input
              className="sv-input"
              style={{ marginBottom: 16, fontSize: "0.85rem" }}
              placeholder="Filter by name or location…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />

            {/* Items */}
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton" style={{ height: 72, borderRadius: 12 }} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🗃️</div>
                <div style={{ fontFamily: "var(--mono)", fontSize: "0.82rem" }}>
                  {filter ? "No items match your filter." : "Nothing saved yet. Log your first item!"}
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {filtered.map((item, i) => (
                  <ItemCard key={item._id || item.item_name + i} item={item} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
