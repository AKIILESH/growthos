import Ring from "../Ring";
import { TITLES } from "../../constants";

export default function StatsView({ lvl, lvlPct, xp, nxtLvl, streak, perfectDays, totalChecks, weekDays, total }) {
  return (
    <>
      <div className="ht-desktop-only" style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: "#111827" }}>Your growth</div>
        <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 3 }}>Track your XP, streaks, and progress over time.</div>
      </div>
      <div className="ht-mobile-only" style={{ fontSize: 20, fontWeight: 800, color: "#111827", marginBottom: 18 }}>Your growth</div>

      {/* Level card */}
      <div style={{ background: "#fff", borderRadius: 20, padding: "20px 24px", marginBottom: 14, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", gap: 24, alignItems: "center" }}>
        <Ring pct={lvlPct} size={88} sw={8} color="#6366f1">
          <div style={{ textAlign: "center", lineHeight: 1.1 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#6366f1" }}>{lvl}</div>
            <div style={{ fontSize: 8, color: "#9ca3af", fontWeight: 600 }}>LVL</div>
          </div>
        </Ring>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#111827" }}>{TITLES[lvl]}</div>
          <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2, marginBottom: 10 }}>{xp} / {nxtLvl} XP to next level</div>
          <div style={{ height: 6, background: "#f3f4f6", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ height: "100%", width: lvlPct + "%", background: "linear-gradient(90deg,#6366f1,#8b5cf6)", borderRadius: 6, transition: "width 0.6s ease" }} />
          </div>
        </div>
      </div>

      {/* Stat cards — 4-col desktop, 2-col mobile via CSS class */}
      <div className="ht-stat-grid" style={{ marginBottom: 14 }}>
        {[
          { icon: "🔥", label: "Streak",       val: streak + " days", color: "#f97316" },
          { icon: "✅", label: "Perfect days", val: perfectDays,       color: "#10b981" },
          { icon: "⚡", label: "Total XP",     val: xp,               color: "#6366f1" },
          { icon: "🎯", label: "Total checks", val: totalChecks,       color: "#3b82f6" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 16, padding: "16px 18px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600, marginTop: 2, textTransform: "uppercase", letterSpacing: 0.5 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Weekly bar chart */}
      <div style={{ background: "#fff", borderRadius: 20, padding: "20px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 14 }}>Last 7 days</div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 100 }}>
          {weekDays.map((d, i) => {
            const h = total ? Math.max(6, (d.cnt / total) * 90) : 6;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ width: "100%", height: h, borderRadius: "6px 6px 0 0", background: d.full ? "#6366f1" : d.partial ? "#c7d2fe" : "#f3f4f6", transition: "height 0.5s" }} />
                <div style={{ fontSize: 10, color: d.isToday ? "#6366f1" : "#9ca3af", fontWeight: d.isToday ? 700 : 400 }}>{d.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
