import { DEFAULT_HABITS, LEVELS } from "./constants";

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function getLevel(xp) {
  let l = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i]) l = i;
    else break;
  }
  return l;
}

export function getLvlPct(xp) {
  const l = getLevel(xp);
  const cur = LEVELS[l] || 0;
  const nxt = LEVELS[l + 1] || cur + 500;
  return Math.round(((xp - cur) / (nxt - cur)) * 100);
}

export function loadSt() {
  try {
    return JSON.parse(localStorage.getItem("gt_ai_v1") || "null");
  } catch {
    return null;
  }
}

export function saveSt(s) {
  try {
    localStorage.setItem("gt_ai_v1", JSON.stringify(s));
  } catch { }
}

// Returns 0-100 completion rate for a habit over the last N days (default 7)
export function getHabitMomentum(habitId, days, windowDays = 7) {
  let completed = 0;
  for (let i = 0; i < windowDays; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = d.toISOString().slice(0, 10);
    if (days[k]?.done?.includes(habitId)) completed++;
  }
  return Math.round((completed / windowDays) * 100);
}

// Returns days since last AI analysis (null if never)
export function daysSinceAnalysis(lastAnalyzed) {
  if (!lastAnalyzed) return null;
  const diff = Date.now() - new Date(lastAnalyzed).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function initSt() {
  const sv = loadSt();
  const today = todayKey();
  if (sv) {
    if (!sv.days[today]) sv.days[today] = { done: [], note: "" };
    if (!sv.feedback) sv.feedback = {};
    if (!sv.proposals) sv.proposals = [];
    if (!sv.lastAnalyzed) sv.lastAnalyzed = null;
    if (!sv.userProfile) sv.userProfile = null;   // new field
    
    // Recovery: Fix corrupted state where the profile object was saved as the name
    if (typeof sv.name === "object" && sv.name !== null) {
      if (!sv.userProfile) sv.userProfile = sv.name;
      sv.name = sv.name.name || "Friend";
    }
    
    return sv;
  }
  return {
    habits: DEFAULT_HABITS,
    days: { [today]: { done: [], note: "" } },
    xp: 0,
    bestStreak: 0,
    name: "",                // keep for backwards compat, but will be in profile
    onboarded: false,
    feedback: {},
    proposals: [],
    lastAnalyzed: null,
    userProfile: null,       // store the full profile here
  };
}
