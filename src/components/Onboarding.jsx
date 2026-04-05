import { useState } from "react";

const GOALS = [
  { id: "health", icon: "💪", label: "Health & fitness" },
  { id: "mind", icon: "🧠", label: "Sharpen my mind" },
  { id: "productive", icon: "🎯", label: "Productivity" },
  { id: "calm", icon: "🌿", label: "Peace & balance" },
  { id: "skills", icon: "📈", label: "Build skills" },
  { id: "happiness", icon: "☀️", label: "Daily happiness" },
];

const CHALLENGES = [
  { id: "motivation", label: "Staying motivated after a few days" },
  { id: "consistency", label: "Being consistent every day" },
  { id: "time", label: "Not enough time / too busy" },
  { id: "focus", label: "Getting distracted easily" },
  { id: "overwhelm", label: "Feeling overwhelmed by too many habits" },
  { id: "boring", label: "Habits become boring quickly" },
];

const MOTIVATION_STYLES = [
  { id: "rewards", label: "🎁 Rewards & incentives", desc: "I love earning something" },
  { id: "accountability", label: "👥 Accountability", desc: "Having a partner or coach helps" },
  { id: "progress", label: "📊 Progress tracking", desc: "Seeing streaks and stats motivates me" },
  { id: "variety", label: "🌀 Variety & novelty", desc: "I need fresh challenges often" },
];

const TIME_OPTIONS = [
  { value: 5, label: "🌱 5 minutes – Micro habits" },
  { value: 15, label: "⏱️ 15 minutes – Daily reset" },
  { value: 30, label: "📘 30 minutes – Deep work / gym" },
  { value: 60, label: "🔥 1 hour – Serious commitment" },
];

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [goals, setGoals] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [timePerDay, setTimePerDay] = useState(15);
  const [motivationStyle, setMotivationStyle] = useState("progress");
  const [pastStruggles, setPastStruggles] = useState("");

  const toggle = (list, setList, id) =>
    setList((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const steps = [
    {
      title: "Welcome to your\ngrowth journey",
      body: (
        <div style={{ textAlign: "center", padding: "10px 0" }}>
          <div style={{ fontSize: 72, marginBottom: 16 }}>🌱</div>
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 16, padding: "16px 20px", maxWidth: 300, margin: "0 auto" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#15803d", marginBottom: 4 }}>AI-powered growth</div>
            <div style={{ fontSize: 13, color: "#166534", lineHeight: 1.6 }}>
              Your personal coach learns about you – your struggles, time, and motivations – to give you real, specific guidance, not generic advice.
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "What's your name?",
      body: (
        <div style={{ maxWidth: 300, margin: "0 auto" }}>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(2)}
            placeholder="Your first name"
            style={{ width: "100%", padding: "16px", fontSize: 20, border: "2px solid #e5e7eb", borderRadius: 14, outline: "none", fontFamily: "inherit", textAlign: "center", boxSizing: "border-box" }}
            onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
        </div>
      ),
    },
    {
      title: `What matters most to you${name ? ", " + name : ""}?`,
      body: (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, maxWidth: 340, margin: "0 auto" }}>
          {GOALS.map((g) => (
            <button
              key={g.id}
              onClick={() => toggle(goals, setGoals, g.id)}
              style={{
                padding: "14px 10px",
                borderRadius: 14,
                border: `2px solid ${goals.includes(g.id) ? "#6366f1" : "#e5e7eb"}`,
                background: goals.includes(g.id) ? "#eef2ff" : "#fff",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "inherit",
              }}
            >
              <div style={{ fontSize: 24, marginBottom: 6 }}>{g.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: goals.includes(g.id) ? "#4338ca" : "#374151", lineHeight: 1.3 }}>{g.label}</div>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "What's your biggest challenge?",
      body: (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 340, margin: "0 auto" }}>
          {CHALLENGES.map((c) => (
            <button
              key={c.id}
              onClick={() => toggle(challenges, setChallenges, c.id)}
              style={{
                padding: "12px 14px",
                borderRadius: 14,
                border: `2px solid ${challenges.includes(c.id) ? "#6366f1" : "#e5e7eb"}`,
                background: challenges.includes(c.id) ? "#eef2ff" : "#fff",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "inherit",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color: challenges.includes(c.id) ? "#4338ca" : "#374151" }}>{c.label}</div>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "How much time can you commit daily?",
      body: (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 340, margin: "0 auto" }}>
          {TIME_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTimePerDay(opt.value)}
              style={{
                padding: "14px 16px",
                borderRadius: 14,
                border: `2px solid ${timePerDay === opt.value ? "#6366f1" : "#e5e7eb"}`,
                background: timePerDay === opt.value ? "#eef2ff" : "#fff",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "inherit",
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 600, color: timePerDay === opt.value ? "#4338ca" : "#374151" }}>{opt.label}</div>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "What keeps you going?",
      body: (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 340, margin: "0 auto" }}>
          {MOTIVATION_STYLES.map((style) => (
            <button
              key={style.id}
              onClick={() => setMotivationStyle(style.id)}
              style={{
                padding: "12px 16px",
                borderRadius: 14,
                border: `2px solid ${motivationStyle === style.id ? "#6366f1" : "#e5e7eb"}`,
                background: motivationStyle === style.id ? "#eef2ff" : "#fff",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "inherit",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color: motivationStyle === style.id ? "#4338ca" : "#374151" }}>{style.label}</div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>{style.desc}</div>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "What hasn't worked for you before?",
      body: (
        <div style={{ maxWidth: 340, margin: "0 auto" }}>
          <textarea
            value={pastStruggles}
            onChange={(e) => setPastStruggles(e.target.value)}
            placeholder="E.g., 'I tried journaling but got bored after 3 days', 'Too many habits at once made me quit'..."
            rows={4}
            style={{ width: "100%", padding: "14px", fontSize: 14, border: "2px solid #e5e7eb", borderRadius: 14, fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
          />
          <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 8 }}>This helps me avoid suggesting habits that you already know don't work.</div>
        </div>
      ),
    },
    {
      title: "Your AI coach is ready",
      body: (
        <div style={{ maxWidth: 340, margin: "0 auto" }}>
          {[
            { icon: "✦", color: "#6366f1", bg: "#eef2ff", t: "Personalized habits", d: "I'll suggest habits that fit your goals, time, and motivation style." },
            { icon: "💬", color: "#10b981", bg: "#ecfdf5", t: "Chat anytime", d: "Ask your coach anything — patterns, advice, motivation." },
            { icon: "🔍", color: "#f59e0b", bg: "#fffbeb", t: "Reflection analysis", d: "Claude reads your journal and gives specific feedback." },
            { icon: "🎯", color: "#3b82f6", bg: "#eff6ff", t: "Adaptive difficulty", d: "Habits automatically adjust when you're ready for more or need a break." },
          ].map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: "14px 16px", background: "#f9fafb", borderRadius: 14, marginBottom: 10, alignItems: "flex-start" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: r.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: r.color, flexShrink: 0 }}>{r.icon}</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 3, color: "#111827" }}>{r.t}</div>
                <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>{r.d}</div>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const curStep = steps[step];
  const canNext = () => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2) return goals.length > 0;
    if (step === 3) return challenges.length > 0;
    // time, motivationStyle, pastStruggles are optional
    return true;
  };

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      // Build user profile object
      const profile = {
        name: name.trim(),
        goals,
        challenges,
        timePerDay,
        motivationStyle,
        pastStruggles: pastStruggles.trim(),
      };
      onDone(profile);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1rem", fontFamily: "system-ui,sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 40, flexWrap: "wrap" }}>
          {steps.map((_, i) => (
            <div
              key={i}
              style={{
                height: 4,
                width: i === step ? 36 : 16,
                borderRadius: 4,
                background: i <= step ? "#6366f1" : "#e5e7eb",
                transition: "all 0.3s",
              }}
            />
          ))}
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "#111827", textAlign: "center", marginBottom: 10, lineHeight: 1.25, whiteSpace: "pre-line" }}>{curStep.title}</h1>
        <div style={{ marginBottom: 36 }}>{curStep.body}</div>
        <div style={{ display: "flex", gap: 10 }}>
          {step > 0 && (
            <button onClick={() => setStep((s) => s - 1)} style={{ flex: 1, padding: 14, borderRadius: 14, border: "1.5px solid #e5e7eb", background: "#fff", fontSize: 15, cursor: "pointer", fontFamily: "inherit", color: "#6b7280" }}>
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={!canNext()}
            style={{
              flex: 2,
              padding: 14,
              borderRadius: 14,
              border: "none",
              background: canNext() ? "#6366f1" : "#c7d2fe",
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              cursor: canNext() ? "pointer" : "default",
              fontFamily: "inherit",
            }}
          >
            {step === steps.length - 1 ? "Let's go 🚀" : "Continue →"}
          </button>
        </div>
      </div>
    </div>
  );
}