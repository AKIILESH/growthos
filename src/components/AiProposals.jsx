import { useState } from "react";
import { XP_MAP, CAT } from "../constants";

const TYPE_META = {
  difficulty_up:   { icon: "🔥", label: "Level Up",       color: "#6366f1", bg: "#eef2ff" },
  difficulty_down: { icon: "🧘", label: "Ease Off",       color: "#f59e0b", bg: "#fffbeb" },
  retire:          { icon: "📦", label: "Retire Habit",   color: "#ef4444", bg: "#fef2f2" },
  add:             { icon: "✨", label: "New Habit",       color: "#10b981", bg: "#ecfdf5" },
  modify:          { icon: "✏️",  label: "Refine Habit",   color: "#3b82f6", bg: "#eff6ff" },
};

export default function AiProposals({ proposals, habits, onAccept, onDismiss }) {
  const pending = proposals.filter((p) => p.status === "pending");
  const [expanded, setExpanded] = useState(true);

  if (!pending.length) return null;

  return (
    <div style={{ marginBottom: 20 }}>
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: expanded ? 12 : 0, background: "none", border: "none", cursor: "pointer", padding: 0, width: "100%", fontFamily: "inherit" }}
      >
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🤖</div>
        <div style={{ flex: 1, textAlign: "left" }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#111827" }}>AI Recommendations</div>
          <div style={{ fontSize: 11, color: "#9ca3af" }}>{pending.length} suggestion{pending.length > 1 ? "s" : ""} based on your patterns</div>
        </div>
        <div style={{ fontSize: 12, color: "#9ca3af" }}>{expanded ? "▲" : "▼"}</div>
      </button>

      {expanded && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {pending.map((p) => {
            const meta = TYPE_META[p.type] || TYPE_META.modify;
            const habit = habits.find((h) => h.id === p.habitId);
            const catCfg = habit ? CAT[habit.cat] : null;

            return (
              <div key={p.id} style={{
                background: "#fff",
                border: `1.5px solid ${meta.color}22`,
                borderRadius: 16,
                padding: "14px 16px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}>
                {/* Type badge + habit name */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: meta.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                    {meta.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 20, background: meta.bg, color: meta.color }}>{meta.label}</span>
                      {habit && (
                        <span style={{ fontSize: 11, color: "#6b7280" }}>→ {habit.name}</span>
                      )}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginTop: 3 }}>{p.title}</div>
                  </div>
                </div>

                {/* Reason */}
                <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.65, marginBottom: 10, paddingLeft: 46 }}>
                  {p.reason}
                </div>

                {/* Change preview */}
                {p.type === "add" && p.change && (
                  <div style={{ marginLeft: 46, marginBottom: 10, background: "#f9fafb", borderRadius: 10, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 18 }}>{p.change.icon}</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>{p.change.name}</div>
                      <div style={{ fontSize: 11, color: "#9ca3af" }}>{p.change.desc}</div>
                    </div>
                    <span style={{ marginLeft: "auto", fontSize: 10, color: "#6366f1", fontWeight: 700 }}>+{XP_MAP[p.change.difficulty]}XP</span>
                  </div>
                )}
                {(p.type === "difficulty_up" || p.type === "difficulty_down") && habit && p.change && (
                  <div style={{ marginLeft: 46, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 11, color: "#9ca3af" }}>{habit.difficulty} ({XP_MAP[habit.difficulty]}XP)</span>
                    <span style={{ fontSize: 11, color: "#6b7280" }}>→</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: meta.color }}>{p.change.difficulty} ({XP_MAP[p.change.difficulty]}XP)</span>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: "flex", gap: 8, paddingLeft: 46 }}>
                  <button
                    onClick={() => onAccept(p)}
                    style={{ flex: 1, padding: "8px 0", borderRadius: 10, border: "none", background: meta.color, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
                  >
                    ✓ Apply
                  </button>
                  <button
                    onClick={() => onDismiss(p.id)}
                    style={{ padding: "8px 14px", borderRadius: 10, border: "1.5px solid #e5e7eb", background: "#fff", color: "#9ca3af", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
