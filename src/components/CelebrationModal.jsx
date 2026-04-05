import { XP_MAP, TITLES } from "../constants";

export default function CelebrationModal({ done, habits, streak, lvl, onCoach, onClose }) {
  const totalXp = done.reduce(
    (a, id) => a + XP_MAP[(habits.find((h) => h.id === id)?.difficulty) || "medium"],
    0
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 24, padding: "36px 28px", textAlign: "center", maxWidth: 340, width: "100%", animation: "pop 0.4s ease" }}>
        <div style={{ fontSize: 60, marginBottom: 12 }}>🏆</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", marginBottom: 8 }}>Perfect day!</div>
        <div style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.7, marginBottom: 22 }}>
          All habits complete. You just voted for the best version of yourself.
        </div>
        <div style={{ background: "#eef2ff", borderRadius: 14, padding: 16, marginBottom: 16 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#6366f1" }}>+{totalXp} XP</div>
          <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 700, marginTop: 2 }}>Level {lvl} · {TITLES[lvl]}</div>
        </div>
        {streak > 1 && (
          <div style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#c2410c", fontWeight: 600 }}>
            🔥 {streak}-day streak! Don't break the chain.
          </div>
        )}
        <button onClick={onCoach} style={{ width: "100%", padding: 14, borderRadius: 14, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", marginBottom: 10 }}>
          ✦ Get coach feedback
        </button>
        <button onClick={onClose} style={{ width: "100%", padding: 12, borderRadius: 14, border: "1px solid #e5e7eb", background: "#fff", color: "#6b7280", fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
          Close
        </button>
      </div>
      <style>{`@keyframes pop{from{transform:scale(0.7);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}
