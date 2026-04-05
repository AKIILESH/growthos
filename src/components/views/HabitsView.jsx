import { useState } from "react";
import HabitSuggestions from "../HabitSuggestions";
import AiProposals from "../AiProposals";
import { CAT, XP_MAP } from "../../constants";
import { getHabitMomentum } from "../../utils";

const FEEDBACK_OPTIONS = [
  { key: "too_easy",  label: "Too easy",   icon: "😴", color: "#f59e0b" },
  { key: "perfect",   label: "Just right", icon: "✅", color: "#10b981" },
  { key: "too_hard",  label: "Too hard",   icon: "😤", color: "#ef4444" },
];

function MomentumBar({ pct, color }) {
  const c = pct >= 80 ? "#10b981" : pct >= 50 ? "#6366f1" : pct >= 25 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
        <span style={{ fontSize: 9, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>7-day momentum</span>
        <span style={{ fontSize: 9, fontWeight: 800, color: c }}>{pct}%</span>
      </div>
      <div style={{ height: 4, background: "#f3f4f6", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: pct + "%", background: c, borderRadius: 4, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

export default function HabitsView({ st, allDays, total, onAddHabit, onAddSuggestion, onDelete, onFeedback, onAcceptProposal, onDismissProposal, onAnalyze, analyzing }) {
  const [feedbackOpen, setFeedbackOpen] = useState(null); // habitId with open feedback

  return (
    <>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#111827" }}>My habits</div>
          <div className="ht-desktop-only" style={{ fontSize: 13, color: "#9ca3af", marginTop: 3 }}>Manage and track your daily commitments.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onAnalyze}
            disabled={analyzing}
            style={{
              padding: "9px 16px", borderRadius: 20, border: "1.5px solid #6366f1",
              background: analyzing ? "#f9fafb" : "#eef2ff", color: analyzing ? "#9ca3af" : "#6366f1",
              fontSize: 12, fontWeight: 700, cursor: analyzing ? "not-allowed" : "pointer",
              fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6, transition: "all 0.15s",
            }}
          >
            {analyzing ? (
              <><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</span> Analysing…</>
            ) : (
              <>🤖 AI Review</>
            )}
          </button>
          <button onClick={onAddHabit} style={{
            padding: "9px 18px", borderRadius: 20, border: "none", background: "#6366f1", color: "#fff",
            fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "opacity 0.15s",
          }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>
            + Add habit
          </button>
        </div>
      </div>

      {/* AI Proposals */}
      {st.proposals?.length > 0 && (
        <AiProposals
          proposals={st.proposals}
          habits={st.habits}
          onAccept={onAcceptProposal}
          onDismiss={onDismissProposal}
        />
      )}

      {/* AI Suggestions (Claude-powered new habit ideas) */}
      <HabitSuggestions st={st} onAdd={onAddSuggestion} />

      {/* Habit cards */}
      {st.habits.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 0", color: "#d1d5db", fontSize: 14 }}>
          No habits yet. Add one above! 🌱
        </div>
      ) : (
        <div className="ht-habit-grid">
          {st.habits.map((h) => {
            const cfg = CAT[h.cat] || CAT.mind;
            const times = allDays.filter(([, d]) => d.done.includes(h.id)).length;
            const momentum = getHabitMomentum(h.id, st.days);
            const feedback = st.feedback?.[h.id];
            const isFeedbackOpen = feedbackOpen === h.id;

            return (
              <div key={h.id} style={{ background: "#fff", borderRadius: 16, padding: "14px 16px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", border: "1.5px solid #f3f4f6" }}>
                {/* Main row */}
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 46, height: 46, borderRadius: 12, background: cfg.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                    {h.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 2 }}>{h.name}</div>
                    {h.desc && <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>{h.desc}</div>}
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: cfg.bg, color: cfg.dark }}>{cfg.label}</span>
                      <span style={{ fontSize: 10, color: "#6b7280" }}>✓ {times}×</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af" }}>{h.difficulty} · +{XP_MAP[h.difficulty]}XP</span>
                      {feedback && (
                        <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 10, background: feedback === "too_hard" ? "#fef2f2" : feedback === "too_easy" ? "#fffbeb" : "#ecfdf5", color: feedback === "too_hard" ? "#ef4444" : feedback === "too_easy" ? "#f59e0b" : "#10b981" }}>
                          {feedback === "too_hard" ? "😤 Hard" : feedback === "too_easy" ? "😴 Easy" : "✅ Perfect"}
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Actions */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
                    <button
                      onClick={() => setFeedbackOpen(isFeedbackOpen ? null : h.id)}
                      title="Give feedback"
                      style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${isFeedbackOpen ? "#6366f1" : "#e5e7eb"}`, background: isFeedbackOpen ? "#eef2ff" : "#fff", color: isFeedbackOpen ? "#6366f1" : "#9ca3af", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      💬
                    </button>
                    <button
                      onClick={() => onDelete(h.id)}
                      style={{ width: 28, height: 28, borderRadius: 8, border: "1px solid #fee2e2", background: "#fff", color: "#f87171", cursor: "pointer", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      ×
                    </button>
                  </div>
                </div>

                {/* Momentum bar */}
                <MomentumBar pct={momentum} />

                {/* Feedback panel */}
                {isFeedbackOpen && (
                  <div style={{ marginTop: 10, display: "flex", gap: 6, paddingTop: 10, borderTop: "1px solid #f3f4f6" }}>
                    <div style={{ fontSize: 10, color: "#9ca3af", alignSelf: "center", marginRight: 4, fontWeight: 600 }}>Rate:</div>
                    {FEEDBACK_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => {
                          onFeedback(h.id, opt.key);
                          setFeedbackOpen(null);
                        }}
                        style={{
                          flex: 1, padding: "6px 4px", borderRadius: 10, fontSize: 10, fontWeight: 700,
                          border: `1.5px solid ${feedback === opt.key ? opt.color : "#e5e7eb"}`,
                          background: feedback === opt.key ? opt.color + "15" : "#fff",
                          color: feedback === opt.key ? opt.color : "#6b7280",
                          cursor: "pointer", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                        }}
                      >
                        <span>{opt.icon}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Spin animation */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
