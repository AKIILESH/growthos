import DailyInsight from "../DailyInsight";
import Ring from "../Ring";
import { CAT, XP_MAP } from "../../constants";

export default function TodayView({ st, done, total, pct, weekDays, today, flash, toggle, onAddHabit, isMobile }) {
  return (
    <>
      {/* Page title — desktop only */}
      <div className="ht-desktop-only" style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: "#111827" }}>Today's habits</div>
        <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 3 }}>Stay consistent — every check-in counts.</div>
      </div>

      <DailyInsight st={st} />

      {/* Progress ring + week strip */}
      <div style={{ background: "#fff", borderRadius: 20, padding: isMobile ? "18px" : "22px 28px", marginBottom: 20, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", gap: isMobile ? 16 : 24, alignItems: "center" }}>
        <Ring pct={pct} size={isMobile ? 84 : 96} sw={isMobile ? 8 : 9} color={pct === 100 ? "#10b981" : "#6366f1"}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, color: "#111827", lineHeight: 1 }}>{pct}%</div>
          </div>
        </Ring>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: isMobile ? 15 : 17, fontWeight: 700, color: "#111827", marginBottom: 4 }}>
            {done.length}/{total} habits complete
          </div>
          <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5, marginBottom: 12 }}>
            {pct === 100 ? "🎉 Perfect day!" : pct >= 75 ? "🔥 Almost there!" : pct >= 50 ? "💪 Keep going!" : pct > 0 ? "⚡ Stay the course!" : "Your future self is watching."}
          </div>
          <div style={{ display: "flex", gap: isMobile ? 5 : 8 }}>
            {weekDays.map((d, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                <div style={{ fontSize: 8, color: "#9ca3af" }}>{d.label}</div>
                <div style={{
                  width: isMobile ? 22 : 28, height: isMobile ? 22 : 28, borderRadius: "50%",
                  background: d.full ? "#10b981" : d.partial ? "#d1fae5" : d.isToday ? "#eef2ff" : "#f3f4f6",
                  border: `2px solid ${d.isToday ? "#6366f1" : "transparent"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: isMobile ? 9 : 10, fontWeight: 700, color: d.full ? "#fff" : "#9ca3af",
                }}>
                  {d.full ? "✓" : d.cnt || d.date}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Habit list grouped by category — 2-col grid on desktop via CSS class */}
      {["soul", "mind", "body", "skill"].map((cat) => {
        const habs = st.habits.filter((h) => h.cat === cat);
        if (!habs.length) return null;
        const cfg = CAT[cat];
        return (
          <div key={cat} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: cfg.dark, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color }} />
              {cfg.label}
              <span style={{ color: "#d1d5db" }}>·</span>
              <span style={{ color: "#9ca3af", fontWeight: 500 }}>{habs.filter((h) => done.includes(h.id)).length}/{habs.length}</span>
            </div>
            <div className="ht-habit-grid">
              {habs.map((h) => {
                const isDone = done.includes(h.id);
                const isFlash = flash === h.id;
                return (
                  <button key={h.id} onClick={() => toggle(h.id)} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "14px 16px",
                    background: isDone ? cfg.bg : "#fff",
                    border: `1.5px solid ${isDone ? cfg.color + "55" : "#f0f0f0"}`,
                    borderRadius: 16, cursor: "pointer", textAlign: "left", width: "100%",
                    transform: isFlash ? "scale(0.97)" : "scale(1)", transition: "all 0.18s", fontFamily: "inherit",
                    boxShadow: isDone ? "none" : "0 1px 3px rgba(0,0,0,0.04)",
                  }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0, background: isDone ? cfg.color : cfg.bg, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.25s" }}>
                      {isDone ? <span style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>✓</span> : h.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: isDone ? cfg.dark : "#111827", textDecoration: isDone ? "line-through" : "none", textDecorationColor: cfg.light }}>
                        {h.name}
                      </div>
                      {h.desc && <div style={{ fontSize: 11, color: isDone ? cfg.color : "#9ca3af", marginTop: 2 }}>{h.desc}</div>}
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: isDone ? cfg.dark : "#e5e7eb" }}>+{XP_MAP[h.difficulty || "medium"]}</div>
                      <div style={{ fontSize: 9, color: "#d1d5db", letterSpacing: 0.5, textTransform: "uppercase" }}>XP</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <button onClick={onAddHabit} style={{
        width: "100%", padding: 14, borderRadius: 16, border: "2px dashed #d1d5db", background: "transparent",
        fontSize: 13, color: "#9ca3af", cursor: "pointer", fontFamily: "inherit",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.2s",
      }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.color = "#6366f1"; e.currentTarget.style.background = "#eef2ff"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#d1d5db"; e.currentTarget.style.color = "#9ca3af"; e.currentTarget.style.background = "transparent"; }}>
        <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Add a new habit
      </button>
    </>
  );
}
