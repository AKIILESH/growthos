import { useState } from "react";
import { callClaude, buildContext } from "../api";

export default function DailyInsight({ st }) {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    if (loading || loaded) return;
    setLoading(true);
    const system = `You are a growth coach. Give a single punchy, personalized morning insight (2-3 sentences max) based on the user's habit data. Be specific to their actual numbers. Warm and direct. No fluff. No greeting.`;
    const ctx = buildContext(st);
    try {
      await callClaude(
        [{ role: "user", content: `Based on my data, give me my personalized insight for today:\n${ctx}` }],
        system,
        setInsight
      );
      setLoaded(true);
    } catch {
      setInsight("Keep showing up. Every habit you complete today is a vote for the person you're becoming.");
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 18, padding: "16px 18px", marginBottom: 14, color: "#fff", cursor: loaded ? "default" : "pointer" }}
      onClick={load}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>✦</div>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, opacity: 0.85 }}>AI INSIGHT</span>
        {!loaded && !loading && <span style={{ fontSize: 10, opacity: 0.6, marginLeft: "auto" }}>tap to load</span>}
      </div>
      {loading && (
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.6)", animation: `bounce 1s ${i * 0.15}s infinite` }} />
          ))}
        </div>
      )}
      {!loading && (
        <div style={{ fontSize: 13, lineHeight: 1.65, opacity: insight ? 1 : 0.6 }}>
          {insight || "Tap to get your personalized insight from your AI coach..."}
        </div>
      )}
      <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}`}</style>
    </div>
  );
}
