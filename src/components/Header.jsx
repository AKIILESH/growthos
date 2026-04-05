import { TITLES } from "../constants";

export default function Header({ name, greet, streak, xp, lvl, lvlPct, nxtLvl }) {
  return (
    <div style={{ background: "#fff", padding: "20px 18px 14px", borderBottom: "1px solid #f0f0f0", position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 19, fontWeight: 800, color: "#111827" }}>{greet}, {name} 👋</div>
          <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
            {new Date().toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" })}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <div style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 20, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: "#c2410c" }}>
            🔥 {streak}
          </div>
          <div style={{ background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: 20, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: "#4338ca" }}>
            ⚡{xp}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ background: "#6366f1", color: "#fff", borderRadius: 8, padding: "2px 8px", fontSize: 11, fontWeight: 800, letterSpacing: 1, whiteSpace: "nowrap" }}>
          LVL {lvl}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ height: 5, background: "#f3f4f6", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ height: "100%", width: lvlPct + "%", background: "linear-gradient(90deg,#6366f1,#8b5cf6)", borderRadius: 6, transition: "width 0.6s ease" }} />
          </div>
          <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>
            {TITLES[lvl]} · {xp} / {nxtLvl} XP
          </div>
        </div>
      </div>
    </div>
  );
}
