import { TITLES } from "../constants";

const NAV = [
  ["today",  "📋", "Today"],
  ["coach",  "✦",  "Coach"],
  ["stats",  "📊", "Stats"],
  ["habits", "⚙️", "Habits"],
  ["review", "📓", "Reflect"],
];

export default function Sidebar({ name, greet, streak, xp, lvl, lvlPct, nxtLvl, view, onNavigate }) {
  return (
    <aside style={{
      width: 260,
      flexShrink: 0,
      background: "#fff",
      borderRight: "1px solid #f0f0f0",
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      position: "sticky",
      top: 0,
      overflowY: "auto",
    }}>
      {/* App brand */}
      <div style={{ padding: "28px 24px 20px" }}>
        <div style={{ fontSize: 22, fontWeight: 900, color: "#111827", letterSpacing: -0.5 }}>
          <span style={{ color: "#6366f1" }}>◆</span> GrowthOS
        </div>
        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
          {new Date().toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" })}
        </div>
      </div>

      {/* User card */}
      <div style={{ margin: "0 16px 20px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 16, padding: "16px" }}>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginBottom: 4 }}>{greet} 👋</div>
        <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 12 }}>{name}</div>
        {/* Streak + XP badges */}
        <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700, color: "#fff" }}>🔥 {streak}</div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700, color: "#fff" }}>⚡ {xp} XP</div>
        </div>
        {/* XP bar */}
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", marginBottom: 5 }}>
          {TITLES[lvl]} · LVL {lvl}
        </div>
        <div style={{ height: 5, background: "rgba(255,255,255,0.2)", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ height: "100%", width: lvlPct + "%", background: "#fff", borderRadius: 6, transition: "width 0.6s ease" }} />
        </div>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>{xp} / {nxtLvl} XP</div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "0 12px" }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: "#d1d5db", letterSpacing: 1.2, textTransform: "uppercase", padding: "0 12px", marginBottom: 8 }}>
          Navigation
        </div>
        {NAV.map(([id, icon, lbl]) => {
          const active = view === id;
          return (
            <button key={id} onClick={() => onNavigate(id)} style={{
              display: "flex", alignItems: "center", gap: 12,
              width: "100%", padding: "11px 14px", borderRadius: 12,
              border: "none", cursor: "pointer", fontFamily: "inherit",
              background: active ? "#eef2ff" : "transparent",
              color: active ? "#4338ca" : "#6b7280",
              fontWeight: active ? 700 : 500,
              fontSize: 14,
              marginBottom: 2,
              transition: "all 0.15s",
            }}
              onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = "#f9fafb"; e.currentTarget.style.color = "#374151"; } }}
              onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#6b7280"; } }}
            >
              <span style={{ fontSize: id === "coach" ? 15 : 14, width: 20, textAlign: "center" }}>{icon}</span>
              {lbl}
              {active && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#6366f1" }} />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "16px 24px", borderTop: "1px solid #f0f0f0" }}>
        <div style={{ fontSize: 10, color: "#d1d5db" }}>AI-powered · Built with ♥</div>
      </div>
    </aside>
  );
}
