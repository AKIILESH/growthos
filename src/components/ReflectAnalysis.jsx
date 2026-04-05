import { useState } from "react";
import { callClaude, buildContext } from "../api";

export default function ReflectAnalysis({ st, note }) {
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  const analyse = async () => {
    if (!note.trim() || loading) return;
    setLoading(true);
    setAnalysis("");
    const system = `You are a growth coach analysing a user's daily journal. Be insightful, empathetic, and specific. Pick up on emotional cues, patterns, and opportunities. 2-3 sentences. Never generic.`;
    try {
      await callClaude(
        [{ role: "user", content: `My journal today: "${note}"\n\nMy context: ${buildContext(st)}\n\nGive me your analysis.` }],
        system,
        setAnalysis
      );
    } catch {
      setAnalysis("Your reflection shows self-awareness — that's the foundation of lasting change.");
    } finally {
      setLoading(false);
    }
  };

  if (!note.trim()) return null;

  return (
    <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 14, padding: "14px 16px", marginTop: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: analysis ? 10 : 0 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#15803d", letterSpacing: 0.5 }}>✦ AI ANALYSIS</div>
        {!analysis && !loading && (
          <button onClick={analyse} style={{ fontSize: 11, color: "#15803d", background: "#dcfce7", border: "none", borderRadius: 10, padding: "4px 10px", cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>
            Analyse my entry
          </button>
        )}
      </div>
      {loading && <div style={{ fontSize: 12, color: "#16a34a", opacity: 0.7 }}>Reading your reflection...</div>}
      {analysis && <div style={{ fontSize: 13, color: "#166534", lineHeight: 1.65 }}>{analysis}</div>}
    </div>
  );
}
