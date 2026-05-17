import React, { useState } from "react";
import CameraCapture from "../components/CameraCapture";
import { useApp } from "../store/AppContext";
import toast from "react-hot-toast";

export default function DetectItem() {
  const { addItem } = useApp();
  const [detected, setDetected]     = useState([]);
  const [locations, setLocations]   = useState({});
  const [saving, setSaving]         = useState({});
  const [saved, setSaved]           = useState({});

  function handleDetected(items) {
    setDetected(items);
    const locs = {};
    items.forEach((d) => { locs[d.object] = ""; });
    setLocations(locs);
    setSaved({});
  }

  async function saveDetected(obj) {
    const loc = locations[obj]?.trim();
    if (!loc) { toast.error("Enter a location first!"); return; }
    setSaving((s) => ({ ...s, [obj]: true }));
    try {
      await addItem(obj, loc, "", "ai");
      setSaved((s) => ({ ...s, [obj]: true }));
      toast.success(`✅ ${obj} saved at ${loc}!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving((s) => ({ ...s, [obj]: false }));
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>

      {/* Heading */}
      <div style={{ marginBottom: 28, animation: "fadeUp .4s ease both" }}>
        <h1 style={{ fontWeight: 700, fontSize: "1.6rem", marginBottom: 4 }}>
          AI Object <span style={{ color: "var(--ember)" }}>Detection</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
          Capture or upload an image → Detect objects automatically → Log their locations.
        </p>
      </div>

      {/* Phase 3 notice */}
      <div style={{
        background: "var(--ember-dim)",
        border: "1px solid rgba(249,115,22,.3)",
        borderRadius: 10,
        padding: "12px 16px",
        marginBottom: 24,
        fontFamily: "var(--mono)",
        fontSize: "0.78rem",
        color: "var(--ember)",
        animation: "fadeUp .4s .04s ease both", opacity: 0, animationFillMode: "forwards",
      }}>
        🚧 Phase 3 — YOLO integration coming soon. Currently using mock detection results for demo.
        <br />
        <span style={{ opacity: 0.7 }}>
          To enable real detection: install <code>ultralytics</code> and uncomment YOLO code in <code>routes.py /detect</code>
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>

        {/* Camera panel */}
        <div className="sv-card" style={{ padding: 24, animation: "fadeUp .4s .08s ease both", opacity: 0, animationFillMode: "forwards" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "var(--ember-dim)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 15,
            }}>◎</div>
            <span className="section-label">Camera / Image Input</span>
          </div>
          <CameraCapture onDetected={handleDetected} />
        </div>

        {/* Log detected items */}
        <div className="sv-card" style={{ padding: 24, animation: "fadeUp .4s .12s ease both", opacity: 0, animationFillMode: "forwards" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "var(--jade-dim)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 15,
            }}>📌</div>
            <span className="section-label">Log Detected Items</span>
          </div>

          {detected.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
              <div style={{ fontFamily: "var(--mono)", fontSize: "0.8rem" }}>
                Detect objects from the camera panel, then log them here.
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {detected.map((d, i) => (
                <div key={i} style={{
                  background: "var(--surface2)",
                  border: saved[d.object]
                    ? "1px solid rgba(0,214,143,.4)"
                    : "1px solid var(--border)",
                  borderRadius: 10,
                  padding: "12px 14px",
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}>
                    <span style={{ fontWeight: 700, textTransform: "capitalize", fontSize: "0.9rem" }}>
                      📦 {d.object}
                    </span>
                    {d.confidence && (
                      <span style={{
                        fontFamily: "var(--mono)",
                        fontSize: "0.7rem",
                        color: "var(--jade)",
                        background: "var(--jade-dim)",
                        padding: "2px 8px",
                        borderRadius: 100,
                      }}>
                        {Math.round(d.confidence * 100)}% conf
                      </span>
                    )}
                  </div>
                  {saved[d.object] ? (
                    <div style={{ color: "var(--jade)", fontFamily: "var(--mono)", fontSize: "0.78rem" }}>
                      ✅ Saved at: {locations[d.object]}
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        className="sv-input"
                        style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                        placeholder="Enter location…"
                        value={locations[d.object] || ""}
                        onChange={(e) =>
                          setLocations((l) => ({ ...l, [d.object]: e.target.value }))
                        }
                        onKeyDown={(e) => { if (e.key === "Enter") saveDetected(d.object); }}
                      />
                      <button
                        className="sv-btn sv-btn-jade"
                        style={{ padding: "8px 14px", fontSize: "0.82rem", flexShrink: 0 }}
                        onClick={() => saveDetected(d.object)}
                        disabled={saving[d.object]}
                      >
                        {saving[d.object] ? <span className="sv-spinner" /> : "📌"}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* How it works */}
      <div style={{ marginTop: 32, animation: "fadeUp .4s .2s ease both", opacity: 0, animationFillMode: "forwards" }}>
        <div className="glow-line" />
        <div className="section-label" style={{ marginBottom: 14 }}>How AI Detection Works</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
          {[
            { step: "1", icon: "📷", title: "Capture", desc: "Take a photo or upload an image of your desk/room" },
            { step: "2", icon: "🤖", title: "Detect",  desc: "YOLO model identifies objects in the image" },
            { step: "3", icon: "📍", title: "Log",     desc: "Enter locations for detected objects and save" },
            { step: "4", icon: "🔍", title: "Retrieve",desc: "Search from Dashboard anytime to find them" },
          ].map((s) => (
            <div key={s.step} style={{
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{
                  fontFamily: "var(--mono)", fontSize: "0.6rem",
                  color: "var(--jade)",
                  background: "var(--jade-dim)",
                  padding: "2px 6px", borderRadius: 4,
                }}>Step {s.step}</span>
                <span style={{ fontSize: 20 }}>{s.icon}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{s.title}</div>
              <div style={{ color: "var(--muted)", fontSize: "0.78rem", lineHeight: 1.5 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
