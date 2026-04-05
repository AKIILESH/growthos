// api.js
import { todayKey, getHabitMomentum } from "./utils";
import { TITLES, XP_MAP, GOALS } from "./constants";   // GOALS is needed for profile labels

// ─── Groq chat completion (streaming) ─────────────────────────────────────────
export async function callClaude(messages, system, onChunk) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  const groqMessages = [
    ...(system ? [{ role: "system", content: system }] : []),
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: groqMessages,
      max_tokens: 1024,
      stream: true,
    }),
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    console.error("Groq API error", resp.status, errBody);
    throw new Error(`Groq ${resp.status}: ${errBody}`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      // process any remaining buffer if needed
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    
    let boundary = buffer.indexOf('\n');
    while (boundary !== -1) {
      const line = buffer.slice(0, boundary).trim();
      buffer = buffer.slice(boundary + 1);
      
      if (line.startsWith("data: ") && !line.includes("[DONE]")) {
        try {
          const data = JSON.parse(line.slice(6));
          const text = data.choices?.[0]?.delta?.content;
          if (text) {
            full += text;
            onChunk(full);
          }
        } catch (e) {
          console.error("SSE JSON Parse error on line:", line, e);
        }
      }
      boundary = buffer.indexOf('\n');
    }
  }
  return full;
}

// ─── Non-streaming JSON-only call for structured AI tasks ─────────────────────
export async function callGroqJSON(messages, system) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  const groqMessages = [
    ...(system ? [{ role: "system", content: system }] : []),
    ...messages,
  ];

  const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: groqMessages,
      max_tokens: 1500,
      stream: false,
      response_format: { type: "json_object" },
    }),
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    throw new Error(`Groq ${resp.status}: ${errBody}`);
  }

  const data = await resp.json();
  let text = data.choices?.[0]?.message?.content || "{}";
  text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
     text = text.substring(firstBrace, lastBrace + 1);
  }
  text = text.replace(/[\n\r\t]/g, " ");
  return JSON.parse(text);
}

// ─── Habit pattern analysis → AI proposals ────────────────────────────────────
export async function analyzeHabits(st) {
  const allDays = Object.values(st.days);
  const totalDays = Object.keys(st.days).length;

  // Build momentum data for each habit (last 7 days)
  const momentumLines = st.habits.map((h) => {
    const m = getHabitMomentum(h.id, st.days);
    const fb = st.feedback[h.id];
    return `- "${h.name}" (${h.cat}, ${h.difficulty}, ${XP_MAP[h.difficulty]}XP): ${m}% completion last 7 days${fb ? `, user feedback: ${fb}` : ""}`;
  }).join("\n");

  // Recent journal insights
  const recentNotes = Object.entries(st.days)
    .filter(([, v]) => v.note)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 5)
    .map(([k, v]) => `${k}: "${v.note}"`)
    .join("\n");

  const system = `You are an intelligent habit coach AI. Analyze the user's habit patterns and return ONLY a valid JSON object with a "proposals" array.

Each proposal must have:
- "id": unique string (use "p_" + short description)
- "type": one of: "difficulty_up" | "difficulty_down" | "retire" | "add" | "modify"
- "habitId": existing habit id (or null for "add" type)
- "title": short action title (max 8 words)
- "reason": 1-2 sentences explaining why, using their actual data
- "change": object with the specific change:
  - difficulty_up: { "difficulty": "medium"|"hard", "desc": optional new description }
  - difficulty_down: { "difficulty": "easy"|"medium", "desc": optional new description }
  - retire: {}
  - add: { "name": "...", "desc": "...", "cat": "mind|body|soul|skill", "icon": "emoji", "difficulty": "easy|medium|hard" }
  - modify: { "name": "...", "desc": "..." }

Rules:
- Only propose difficulty_up if momentum >= 80% for 7+ days
- Only propose difficulty_down if momentum <= 30% for 7+ days
- Only propose retire if momentum <= 20% for 7+ days AND no user feedback says "too_hard"  
- Add max 1 new habit suggestion per analysis
- Be specific — reference their actual percentages and streaks
- Return 2-4 proposals max`;

  const userMsg = `User: ${st.name || "Friend"} | Level ${getLevel(st.xp)} (${TITLES[getLevel(st.xp)]}) | ${st.xp} XP | ${totalDays} days tracked

Habit performance (last 7 days):
${momentumLines}

Recent journal entries:
${recentNotes || "None"}

Generate personalized habit proposals based on their actual data.`;

  const result = await callGroqJSON(
    [{ role: "user", content: userMsg }],
    system
  );

  return result.proposals || [];
}

// ─── Context builder for Coach tab (includes user profile) ────────────────────
export function buildContext(st) {
  const today = todayKey();
  const td = st.days[today] || { done: [], note: "" };
  const total = st.habits.length;
  const done = td.done.length;

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = d.toISOString().slice(0, 10);
    const dd = st.days[k];
    if (dd && dd.done.length >= total && total > 0) streak++;
    else break;
  }

  const allDays = Object.values(st.days);
  const perfectDays = allDays.filter((v) => v.done.length >= total && total > 0).length;
  const recentNotes = Object.entries(st.days)
    .filter(([, v]) => v.note)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 3)
    .map(([k, v]) => `${k}: "${v.note}"`)
    .join("\n");

  const habitList = st.habits
    .map((h) => {
      const times = allDays.filter((d) => d.done.includes(h.id)).length;
      const momentum = getHabitMomentum(h.id, st.days);
      const isDoneToday = td.done.includes(h.id);
      const fb = st.feedback[h.id];
      return `- ${h.name} (${h.cat}, ${h.difficulty}) — ${times}× total, ${momentum}% last 7d${fb ? `, feedback: ${fb}` : ""}${isDoneToday ? " ✓" : ""}`;
    })
    .join("\n");

  // --- Build user profile section (from onboarding) ---
  const profile = st.userProfile || {};
  let profileText = "";
  if (profile.name) {
    const goalLabels = (profile.goals || [])
      .map((gid) => {
        const found = GOALS.find((g) => g.id === gid);
        return found ? found.label : gid;
      })
      .join(", ");
    profileText = `
User profile:
- Name: ${profile.name}
- Main goals: ${goalLabels || "None"}
- Biggest challenges: ${(profile.challenges || []).join(", ")}
- Daily time available: ${profile.timePerDay || 15} minutes
- Motivation style: ${profile.motivationStyle || "progress"}
- Past struggles: ${profile.pastStruggles || "None provided"}
`;
  }

  return `${profileText}
User: ${st.name || "Friend"}
Level: ${getLevel(st.xp)} (${TITLES[getLevel(st.xp)]}) with ${st.xp} XP
Current streak: ${streak} days | Perfect days: ${perfectDays}
Today: ${done}/${total} habits done

Habits with 7-day momentum:
${habitList}

Recent journal entries:
${recentNotes || "None yet"}`;
}

// Helper: getLevel (if not already imported from utils, define it here)
function getLevel(xp) {
  const LEVELS = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700, 3300];
  let l = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i]) l = i;
    else break;
  }
  return l;
}

export async function buildInitialHabitsJSON(profile) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  const system = `You are an elite productivity and well-being coach. 
Based on the user's detailed profile, generate an exact, highly personalized list of 4-5 starting habits.
Follow these rules strictly:
- Match their 'Motivation Style' and respect their 'Past Struggles'.
- Keep daily time commitment UNDER their 'Daily time available' (important!).
- Pick appropriate categories: "mind", "body", "soul", or "skill".
- Difficulty must be "easy", "medium", or "hard".
- Return ONLY JSON in this format: { "habits": [{ "name": "...", "desc": "...", "cat": "...", "icon": "emoji", "difficulty": "..." }] }.
- Do not wrap in markdown or add explanations. Just raw JSON.`;

  const userFocus = `
Name: ${profile.name}
Goals: ${(profile.goals || []).join(", ")}
Challenges: ${(profile.challenges || []).join(", ")}
Time available: ${profile.timePerDay || 15} minutes
Motivation style: ${profile.motivationStyle || "progress"}
Past struggles: ${profile.pastStruggles || "None"}
`;

  const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: system },
        { role: "user", content: userFocus },
      ],
      max_tokens: 1500,
      stream: false,
      response_format: { type: "json_object" },
    }),
  });

  if (!resp.ok) throw new Error("API build failure");
  
  const data = await resp.json();
  const text = data.choices?.[0]?.message?.content || "{}";
  const parsed = JSON.parse(text);
  
  // Assign random IDs to the raw objects
  return (parsed.habits || []).map((h) => ({
    ...h,
    id: "a_" + Date.now() + Math.random().toString(36).substring(2, 9),
  }));
}