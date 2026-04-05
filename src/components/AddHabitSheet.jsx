import { CAT, ICONS, XP_MAP } from "../constants";

export default function AddHabitSheet({ nh, setNh, onAdd, onClose, isDesktop }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.5)", zIndex: 200,
        display: "flex",
        alignItems: isDesktop ? "center" : "flex-end",
        justifyContent: isDesktop ? "center" : undefined,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: isDesktop ? 20 : "22px 22px 0 0",
          padding: isDesktop ? "28px 32px 32px" : "20px 18px 40px",
          width: isDesktop ? 520 : "100%",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        {!isDesktop && <div style={{ width: 36, height: 4, background: "#e5e7eb", borderRadius: 4, margin: "0 auto 20px" }} />}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#111827" }}>New habit</div>
          {isDesktop && (
            <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid #e5e7eb", background: "#f9fafb", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af" }}>×</button>
          )}
        </div>

        {/* Name */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: 1, marginBottom: 6 }}>HABIT NAME *</div>
          <input
            autoFocus value={nh.name}
            onChange={(e) => setNh((p) => ({ ...p, name: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && nh.name.trim() && onAdd({})}
            placeholder="What will you do every day?"
            style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1.5px solid #e5e7eb", fontSize: 15, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
            onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
        </div>

        {/* Why */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: 1, marginBottom: 6 }}>YOUR WHY</div>
          <input
            value={nh.desc}
            onChange={(e) => setNh((p) => ({ ...p, desc: e.target.value }))}
            placeholder="Your deeper motivation..."
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12, border: "1.5px solid #e5e7eb", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
            onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
        </div>

        {/* Category */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: 1, marginBottom: 8 }}>CATEGORY</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {Object.entries(CAT).map(([cat, cfg]) => (
              <button key={cat} onClick={() => setNh((p) => ({ ...p, cat }))} style={{
                padding: "10px", borderRadius: 12,
                border: `2px solid ${nh.cat === cat ? cfg.color : "#e5e7eb"}`,
                background: nh.cat === cat ? cfg.bg : "#fff",
                cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 700,
                color: nh.cat === cat ? cfg.dark : "#9ca3af",
              }}>
                {cfg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Icon */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: 1, marginBottom: 8 }}>ICON</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {ICONS.map((ic) => (
              <button key={ic} onClick={() => setNh((p) => ({ ...p, icon: ic }))} style={{
                width: 38, height: 38, borderRadius: 10,
                border: `2px solid ${nh.icon === ic ? "#6366f1" : "#e5e7eb"}`,
                background: nh.icon === ic ? "#eef2ff" : "#fff",
                cursor: "pointer", fontSize: 20,
              }}>
                {ic}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: 1, marginBottom: 8 }}>DIFFICULTY</div>
          <div style={{ display: "flex", gap: 8 }}>
            {[
              ["easy",   "Easy",   15, "#10b981", "#ecfdf5", "#047857"],
              ["medium", "Medium", 25, "#f59e0b", "#fffbeb", "#b45309"],
              ["hard",   "Hard",   40, "#ef4444", "#fef2f2", "#b91c1c"],
            ].map(([d, lbl, xp, col, bg, dark]) => (
              <button key={d} onClick={() => setNh((p) => ({ ...p, difficulty: d }))} style={{
                flex: 1, padding: "10px 8px", borderRadius: 12,
                border: `2px solid ${nh.difficulty === d ? col : "#e5e7eb"}`,
                background: nh.difficulty === d ? bg : "#fff",
                cursor: "pointer", fontFamily: "inherit",
              }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: nh.difficulty === d ? dark : "#9ca3af" }}>{lbl}</div>
                <div style={{ fontSize: 11, color: nh.difficulty === d ? col : "#d1d5db", fontWeight: 700 }}>+{xp} XP</div>
              </button>
            ))}
          </div>
        </div>

        <button onClick={() => onAdd({})} disabled={!nh.name.trim()} style={{
          width: "100%", padding: 15, borderRadius: 14, border: "none",
          background: nh.name.trim() ? "#6366f1" : "#e5e7eb",
          color: nh.name.trim() ? "#fff" : "#9ca3af",
          fontSize: 15, fontWeight: 800,
          cursor: nh.name.trim() ? "pointer" : "default",
          fontFamily: "inherit",
        }}>
          Add habit ✓
        </button>
      </div>
    </div>
  );
}
