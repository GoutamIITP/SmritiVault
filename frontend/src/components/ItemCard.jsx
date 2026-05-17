import React, { useState } from "react";
import { useApp } from "../store/AppContext";
import { getEmoji, timeAgo } from "../utils";
import toast from "react-hot-toast";

export default function ItemCard({ item, index }) {
  const { updateItemLocation, removeItem } = useApp();
  const [editing, setEditing] = useState(false);
  const [newLoc, setNewLoc]   = useState(item.location);
  const [newNote, setNewNote] = useState(item.note || "");
  const [loading, setLoading] = useState(false);

  async function handleUpdate() {
    if (!newLoc.trim()) { toast.error("Location cannot be empty"); return; }
    setLoading(true);
    try {
      await updateItemLocation(item.item_name, newLoc.trim(), newNote.trim());
      toast.success(`✏️ ${item.item_name} updated!`);
      setEditing(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${item.item_name}"? This cannot be undone.`)) return;
    try {
      await removeItem(item.item_name);
      toast.success(`🗑️ ${item.item_name} deleted`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  const iconBtn = (onClick, title, emoji, hoverColor) => (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 30, height: 30,
        border: "1px solid var(--border)",
        borderRadius: 7,
        background: "transparent",
        color: "var(--muted)",
        cursor: "pointer",
        fontSize: 12,
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all .2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = hoverColor;
        e.currentTarget.style.color = hoverColor;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.color = "var(--muted)";
      }}
    >
      {emoji}
    </button>
  );

  return (
    <div
      style={{
        background: "var(--surface2)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "14px 16px",
        display: "flex",
        alignItems: "flex-start",
        gap: 14,
        animationName: "fadeUp",
        animationDuration: "0.4s",
        animationDelay: `${index * 0.04}s`,
        animationFillMode: "both",
        transition: "border-color .2s",
      }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--border2)"}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border)"}
    >
      {/* Emoji icon */}
      <div style={{
        width: 42, height: 42,
        background: "rgba(0,214,143,.08)",
        borderRadius: 10,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 20, flexShrink: 0, marginTop: 2,
      }}>
        {getEmoji(item.item_name)}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: "0.95rem", textTransform: "capitalize", marginBottom: 4 }}>
          {item.item_name}
        </div>

        {editing ? (
          <>
            <input
              className="sv-input"
              style={{ padding: "6px 10px", fontSize: "0.82rem", marginBottom: 6 }}
              value={newLoc}
              onChange={(e) => setNewLoc(e.target.value)}
              placeholder="New location…"
              onKeyDown={(e) => { if (e.key === "Enter") handleUpdate(); if (e.key === "Escape") setEditing(false); }}
              autoFocus
            />
            <input
              className="sv-input"
              style={{ padding: "6px 10px", fontSize: "0.78rem" }}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Note (optional)"
            />
          </>
        ) : (
          <>
            <div style={{ fontFamily: "var(--mono)", fontSize: "0.78rem", color: "var(--muted)", marginBottom: 2 }}>
              📍 {item.location}
            </div>
            {item.note && (
              <div style={{ fontFamily: "var(--mono)", fontSize: "0.72rem", color: "var(--text)", opacity: 0.6 }}>
                📝 {item.note}
              </div>
            )}
          </>
        )}
      </div>

      {/* Time */}
      <div style={{ fontFamily: "var(--mono)", fontSize: "0.65rem", color: "var(--muted)", flexShrink: 0, textAlign: "right", paddingTop: 2 }}>
        {timeAgo(item.timestamp)}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0, paddingTop: 2 }}>
        {editing ? (
          <>
            <button
              onClick={handleUpdate}
              disabled={loading}
              style={{
                width: 30, height: 30,
                border: "1px solid rgba(0,214,143,.3)",
                borderRadius: 7,
                background: "rgba(0,214,143,.1)",
                color: "var(--jade)",
                cursor: "pointer",
                fontSize: 13,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
              title="Save"
            >
              {loading ? <span className="sv-spinner" style={{ width: 12, height: 12 }} /> : "✓"}
            </button>
            <button
              onClick={() => { setEditing(false); setNewLoc(item.location); setNewNote(item.note || ""); }}
              style={{
                width: 30, height: 30,
                border: "1px solid var(--border)",
                borderRadius: 7,
                background: "transparent",
                color: "var(--muted)",
                cursor: "pointer",
                fontSize: 13,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
              title="Cancel"
            >✕</button>
          </>
        ) : (
          <>
            {iconBtn(() => setEditing(true), "Edit location", "✏️", "var(--cobalt)")}
            {iconBtn(handleDelete, "Delete", "🗑️", "var(--ember)")}
          </>
        )}
      </div>
    </div>
  );
}
