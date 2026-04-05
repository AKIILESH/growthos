import ReflectAnalysis from "../ReflectAnalysis";

export default function ReflectView({ st, td, today, total, onNoteChange }) {
  return (
    <>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", marginBottom: 4 }}>Daily reflection</div>
        <div style={{ fontSize: 13, color: "#9ca3af" }}>End your day with intention.</div>
      </div>

      {/* 2-col on desktop, stacked on mobile via CSS class */}
      <div className="ht-reflect-grid">

        {/* Left: journal + prompts */}
        <div>
          <div style={{ background: "#fff", borderRadius: 20, padding: "20px 24px", marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#111827", marginBottom: 10 }}>Today's journal</div>
            <textarea
              value={td.note || ""}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="What was your biggest win? What will you do better tomorrow?"
              style={{ width: "100%", minHeight: 130, padding: "12px 14px", borderRadius: 12, border: "1.5px solid #e5e7eb", fontSize: 14, color: "#374151", fontFamily: "inherit", resize: "vertical", outline: "none", boxSizing: "border-box", lineHeight: 1.7 }}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
            />
            <ReflectAnalysis st={st} note={td.note || ""} />
          </div>

          <div style={{ background: "linear-gradient(135deg,#6366f108,#8b5cf608)", border: "1px solid #6366f120", borderRadius: 14, padding: "16px 20px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#6366f1", letterSpacing: 0.5, marginBottom: 8 }}>REFLECTION PROMPTS</div>
            {[
              "What habit am I most proud of completing today?",
              "What was the biggest obstacle I faced?",
              "What's one thing I'll do differently tomorrow?",
            ].map((p, i) => (
              <div key={i} style={{ fontSize: 12, color: "#4338ca", marginBottom: 6, paddingLeft: 10, borderLeft: "2px solid #818cf8", lineHeight: 1.6 }}>· {p}</div>
            ))}
          </div>
        </div>

        {/* Right: journal history */}
        <div style={{ marginTop: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>Journal history</div>
          {Object.entries(st.days)
            .filter(([k, v]) => v.note && k !== today)
            .sort(([a], [b]) => b.localeCompare(a))
            .slice(0, 10)
            .map(([k, v]) => (
              <div key={k} style={{ background: "#fff", borderRadius: 14, padding: "14px 16px", marginBottom: 10, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600 }}>
                    {new Date(k + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 600,
                    color: v.done.length >= total && total > 0 ? "#10b981" : "#f59e0b",
                    background: v.done.length >= total && total > 0 ? "#ecfdf5" : "#fffbeb",
                    padding: "2px 8px", borderRadius: 12,
                  }}>
                    {v.done.length}/{total}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.65 }}>{v.note}</div>
              </div>
            ))}
          {Object.entries(st.days).filter(([k, v]) => v.note && k !== today).length === 0 && (
            <div style={{ fontSize: 13, color: "#d1d5db", textAlign: "center", padding: "32px 0" }}>No past entries yet. Keep journaling! ✍️</div>
          )}
        </div>
      </div>
    </>
  );
}
