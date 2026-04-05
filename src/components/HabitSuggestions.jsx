import { useState, useEffect } from "react";          // ← added useEffect
import { callClaude, buildContext } from "../api";
import { CAT, XP_MAP, GOALS } from "../constants";
import { getHabitMomentum } from "../utils";

export default function HabitSuggestions({ st, onAdd }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Optional: remove or keep – but it won't cause the object error
  useEffect(() => {
    if (st.userProfile && typeof st.userProfile === 'object') {
      console.warn('⚠️ st.userProfile is an object – check for {st.userProfile} in JSX');
    }
  }, [st.userProfile]);

  const load = async () => {
    if (loading || loaded) return;
    setLoading(true);

    const profile = st.userProfile || {};
    const profileText = profile.name
      ? `User profile:
- Name: ${profile.name}
- Goals: ${(profile.goals || []).map(g => GOALS.find(gg => gg.id === g)?.label).join(', ')}
- Challenges: ${(profile.challenges || []).join(', ')}
- Daily time available: ${profile.timePerDay || 15} minutes
- Motivation style: ${profile.motivationStyle || 'progress'}
- Past struggles: ${profile.pastStruggles || 'None provided'}`
      : 'No profile yet';

    const system = `You are a habit coach. Return ONLY a JSON array of 3 habit suggestions. Each: {"name":"...","desc":"...","cat":"mind|body|soul|skill","icon":"emoji","difficulty":"easy|medium|hard","reason":"1 sentence why this fits them"}. No markdown, no extra text.`;

    try {
      let raw = "";
      await callClaude(
        [{
          role: "user", content: `Suggest 3 new habits for me.

${profileText}

My current habits and their performance:
${st.habits.map((h) => {
            const momentum = getHabitMomentum(h.id, st.days);
            const fb = st.feedback[h.id];
            return `- ${h.name} (${h.cat}, ${h.difficulty}) – ${momentum}% completion last 7 days${fb ? `, feedback: ${fb}` : ''}`;
          }).join('\n')}

Recent journal entries:
${Object.entries(st.days)
              .filter(([, v]) => v.note)
              .sort(([a], [b]) => b.localeCompare(a))
              .slice(0, 3)
              .map(([k, v]) => `${k}: "${v.note}"`)
              .join('\n') || 'None'}

Don't suggest habits I already have. Respect my time limit (${profile.timePerDay || 15} min/day) and past struggles. Tailor to my motivation style (${profile.motivationStyle || 'progress'}). Return JSON only.`
        }],
        system,
        (t) => { raw = t; }
      );
      const clean = raw.replace(/```json|```/g, "").trim();
      setSuggestions(JSON.parse(clean));
      setLoaded(true);
    } catch (err) {
      console.error("HabitSuggestions error:", err);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: "#6b7280", letterSpacing: 1, textTransform: "uppercase" }}>✦ AI Suggestions</div>
        <button onClick={load} disabled={loading} style={{ fontSize: 11, color: "#6366f1", background: "#eef2ff", border: "none", borderRadius: 10, padding: "4px 10px", cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>
          {loading ? "Thinking..." : loaded ? "Refresh" : "Get suggestions"}
        </button>
      </div>

      {loading && (
        <div style={{ background: "#fff", borderRadius: 14, padding: "20px", textAlign: "center", color: "#9ca3af", fontSize: 13, border: "1px solid #f0f0f0" }}>
          Analysing your habits...
        </div>
      )}

      <div className={suggestions.length ? "ht-suggest-grid" : ""}>
        {suggestions.map((s, i) => {
          const cfg = CAT[s.cat] || CAT.mind;
          return (
            <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "14px 16px", marginBottom: 8, border: "1px solid #f0f0f0", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: cfg.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{s.icon || "⭐"}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 2 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>{s.desc}</div>
                  <div style={{ fontSize: 11, color: cfg.dark, background: cfg.bg, display: "inline-block", padding: "2px 8px", borderRadius: 10, marginBottom: 6 }}>{s.reason}</div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: cfg.bg, color: cfg.dark }}>{cfg.label}</span>
                    <span style={{ fontSize: 10, color: "#9ca3af" }}>{s.difficulty} · +{XP_MAP[s.difficulty] || 25} XP</span>
                  </div>
                </div>
              </div>
              <button onClick={() => onAdd(s)} style={{ marginTop: 10, width: "100%", padding: "7px 12px", borderRadius: 10, border: "1px solid #6366f1", background: "transparent", color: "#6366f1", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                + Add habit
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}