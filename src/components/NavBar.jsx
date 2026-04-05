const NAV = [
  ["today", "📋", "Today"],
  ["coach", "✦",  "Coach"],
  ["stats", "📊", "Stats"],
  ["habits", "⚙️", "Habits"],
  ["review", "📓", "Reflect"],
];

export default function NavBar({ view, onNavigate }) {
  return (
    <div style={{ display: "flex", background: "#fff", borderBottom: "1px solid #f0f0f0", position: "sticky", top: 80, zIndex: 49 }}>
      {NAV.map(([id, icon, lbl]) => (
        <button key={id} onClick={() => onNavigate(id)} style={{
          flex: 1, padding: "8px 0", border: "none", background: "transparent",
          cursor: "pointer", fontFamily: "inherit",
          borderBottom: `2.5px solid ${view === id ? "#6366f1" : "transparent"}`,
          transition: "all 0.2s",
        }}>
          <div style={{ fontSize: id === "coach" ? 16 : 13 }}>{icon}</div>
          <div style={{ fontSize: 9, fontWeight: view === id ? 700 : 500, color: view === id ? "#6366f1" : "#9ca3af", marginTop: 1 }}>
            {lbl}
          </div>
        </button>
      ))}
    </div>
  );
}
