import { useState, useEffect, useCallback, useRef } from "react";
import { XP_MAP, LEVELS } from "./constants";
import { todayKey, getLevel, getLvlPct, loadSt, saveSt, initSt, daysSinceAnalysis } from "./utils";
import { analyzeHabits, buildInitialHabitsJSON } from "./api";

import Confetti from "./components/Confetti";
import Header from "./components/Header";
import NavBar from "./components/NavBar";
import Sidebar from "./components/Sidebar";
import CoachTab from "./components/CoachTab";
import Onboarding from "./components/Onboarding";
import AddHabitSheet from "./components/AddHabitSheet";
import CelebrationModal from "./components/CelebrationModal";

import TodayView from "./components/views/TodayView";
import StatsView from "./components/views/StatsView";
import HabitsView from "./components/views/HabitsView";
import ReflectView from "./components/views/ReflectView";

// ─── CSS-driven responsive layout ────────────────────────────────────────────
const RESPONSIVE_CSS = `
  .ht-shell-desktop { display: flex !important; }
  .ht-shell-mobile  { display: none  !important; }
  .ht-desktop-only  { display: block !important; }
  .ht-mobile-only   { display: none  !important; }
  .ht-habit-grid    { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .ht-stat-grid     { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .ht-suggest-grid  { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .ht-reflect-grid  { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }

  @media (max-width: 767px) {
    .ht-shell-desktop { display: none  !important; }
    .ht-shell-mobile  { display: block !important; }
    .ht-desktop-only  { display: none  !important; }
    .ht-mobile-only   { display: block !important; }
    .ht-habit-grid    { display: flex; flex-direction: column; gap: 10px; }
    .ht-stat-grid     { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .ht-suggest-grid  { display: block; }
    .ht-reflect-grid  { display: block; }
  }
`;

export default function HabitTracker() {
    const [st, setSt] = useState(initSt);
    const [view, setView] = useState("today");
    const [showAdd, setShowAdd] = useState(false);
    const [celebrate, setCelebrate] = useState(false);
    const [confetti, setConfetti] = useState(false);
    const [nh, setNh] = useState({ name: "", desc: "", cat: "mind", icon: "⭐", difficulty: "medium" });
    const [flash, setFlash] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [generatingInitial, setGeneratingInitial] = useState(false);
    const prevDone = useRef(0);


    // Persist state
    useEffect(() => { const s = initSt(); if (s) setSt(s); }, []);
    useEffect(() => { saveSt(st); }, [st]);

    // Auto-trigger AI analysis: after 3+ days of data, if not analysed in 3 days
    useEffect(() => {
        const dayCount = Object.keys(st.days).length;
        const since = daysSinceAnalysis(st.lastAnalyzed);
        const shouldAnalyze = dayCount >= 3 && (since === null || since >= 3);
        if (shouldAnalyze && !analyzing && st.onboarded && import.meta.env.VITE_GROQ_API_KEY) {
            runAnalysis();
        }
    }, [st.onboarded]); // only check on mount / onboarding change

    // Derived values
    const today = todayKey();
    const td = st.days[today] || { done: [], note: "" };
    const done = td.done;
    const total = st.habits.length;
    const pct = total ? Math.round((done.length / total) * 100) : 0;
    const lvl = getLevel(st.xp);
    const lvlPct = getLvlPct(st.xp);
    const nxtLvl = LEVELS[lvl + 1] || LEVELS[lvl] + 500;
    const hr = new Date().getHours();
    const greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";

    // Streak
    let streak = 0;
    for (let i = 0; i < 365; i++) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const k = d.toISOString().slice(0, 10);
        const dd = st.days[k];
        if (dd && dd.done.length >= total && total > 0) streak++;
        else break;
    }

    // Week days
    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - 6 + i);
        const k = d.toISOString().slice(0, 10);
        const dd = st.days[k];
        const cnt = dd ? dd.done.length : 0;
        const full = cnt >= total && total > 0;
        const partial = cnt > 0 && !full;
        return { k, cnt, isToday: k === today, full, partial, label: ["S", "M", "T", "W", "T", "F", "S"][d.getDay()], date: d.getDate() };
    });

    const allDays = Object.entries(st.days);
    const perfectDays = allDays.filter(([, v]) => v.done.length >= total && total > 0).length;
    const totalChecks = allDays.reduce((a, [, v]) => a + v.done.length, 0);

    // Confetti on perfect day
    useEffect(() => {
        if (done.length > 0 && done.length === total && prevDone.current < total && total > 0) {
            setCelebrate(true);
            setConfetti(true);
            setTimeout(() => setConfetti(false), 4500);
        }
        prevDone.current = done.length;
    }, [done.length, total]);

    // ── Handlers ────────────────────────────────────────────────────────────────
    const toggle = useCallback((id) => {
        const hab = st.habits.find((h) => h.id === id);
        const gain = XP_MAP[hab?.difficulty || "medium"];
        const wasDone = done.includes(id);
        setSt((prev) => {
            const pd = prev.days[today]?.done || [];
            const nd = pd.includes(id) ? pd.filter((x) => x !== id) : [...pd, id];
            return { ...prev, xp: Math.max(0, prev.xp + (wasDone ? -gain : gain)), days: { ...prev.days, [today]: { ...prev.days[today], done: nd } } };
        });
        if (!wasDone) { setFlash(id); setTimeout(() => setFlash(null), 500); }
    }, [st, today, done]);

    const addHabit = (h) => {
        const hab = { ...nh, ...h, id: "h_" + Date.now() };
        setSt((prev) => ({ ...prev, habits: [...prev.habits, hab] }));
        setNh({ name: "", desc: "", cat: "mind", icon: "⭐", difficulty: "medium" });
        setShowAdd(false);
    };

    const delHabit = (id) =>
        setSt((prev) => ({
            ...prev,
            habits: prev.habits.filter((h) => h.id !== id),
            days: Object.fromEntries(Object.entries(prev.days).map(([k, v]) => [k, { ...v, done: v.done.filter((d) => d !== id) }])),
            feedback: Object.fromEntries(Object.entries(prev.feedback || {}).filter(([k]) => k !== id)),
        }));

    const updateNote = (note) =>
        setSt((prev) => ({ ...prev, days: { ...prev.days, [today]: { ...prev.days[today], note } } }));

    // Set feedback for a habit
    const handleFeedback = (habitId, value) =>
        setSt((prev) => ({ ...prev, feedback: { ...prev.feedback, [habitId]: value } }));

    // Run AI analysis → generate proposals
    const runAnalysis = async () => {
        if (analyzing || st.habits.length === 0) return;
        setAnalyzing(true);
        try {
            const proposals = await analyzeHabits(st);
            const stamped = proposals.map((p) => ({
                ...p,
                id: p.id || "p_" + Date.now() + Math.random(),
                status: "pending",
            }));
            setSt((prev) => ({
                ...prev,
                proposals: [...stamped, ...(prev.proposals || []).filter((p) => p.status !== "pending")],
                lastAnalyzed: new Date().toISOString(),
            }));
        } catch (err) {
            console.error("Analysis failed:", err);
        } finally {
            setAnalyzing(false);
        }
    };

    // Apply an accepted proposal
    const handleAcceptProposal = (proposal) => {
        setSt((prev) => {
            let habits = [...prev.habits];

            if (proposal.type === "difficulty_up" || proposal.type === "difficulty_down") {
                habits = habits.map((h) =>
                    h.id === proposal.habitId
                        ? { ...h, difficulty: proposal.change.difficulty, ...(proposal.change.desc ? { desc: proposal.change.desc } : {}) }
                        : h
                );
            } else if (proposal.type === "retire") {
                habits = habits.filter((h) => h.id !== proposal.habitId);
            } else if (proposal.type === "add" && proposal.change) {
                habits = [...habits, { ...proposal.change, id: "h_" + Date.now() }];
            } else if (proposal.type === "modify" && proposal.change) {
                habits = habits.map((h) =>
                    h.id === proposal.habitId ? { ...h, ...proposal.change } : h
                );
            }

            const proposals = (prev.proposals || []).map((p) =>
                p.id === proposal.id ? { ...p, status: "accepted" } : p
            );

            return { ...prev, habits, proposals };
        });
    };

    // Dismiss a proposal
    const handleDismissProposal = (proposalId) =>
        setSt((prev) => ({
            ...prev,
            proposals: (prev.proposals || []).map((p) =>
                p.id === proposalId ? { ...p, status: "dismissed" } : p
            ),
        }));

    // ─── Onboarding handler (receives full profile) ─────────────────────────────
    const handleOnboardingComplete = async (profile) => {
        setGeneratingInitial(true);
        // We set onboarded to false initially but save the profile so we can show loading
        setSt((prev) => ({
            ...prev,
            name: profile.name,
            userProfile: profile,
        }));
        
        try {
            const aiHabits = await buildInitialHabitsJSON(profile);
            setSt((prev) => ({ ...prev, habits: aiHabits, onboarded: true }));
        } catch (err) {
            console.error("AI Habit generation failed:", err);
            // fallback to default habits if generation fails
            setSt((prev) => ({ ...prev, onboarded: true }));
        } finally {
            setGeneratingInitial(false);
        }
    };

    // Onboarding gate
    if (generatingInitial) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f8fafc", fontFamily: "system-ui" }}>
                <div style={{ fontSize: 40, animation: "spin 1s linear infinite", marginBottom: 20 }}>🤖</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>Building your custom habits...</div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 8 }}>AI is designing the perfect plan based on your profile.</div>
                <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }
    
    if (!st.onboarded) {
        return <Onboarding onDone={handleOnboardingComplete} />;
    }

    const viewContent = (isMobileContext) => (
        <>
            {view === "coach" && <CoachTab st={st} isMobile={isMobileContext} onAddHabit={(h) => setSt(prev => ({ ...prev, habits: [...prev.habits, { ...h, id: "h_" + Date.now() }] }))} />}
            {view !== "coach" && (
                <div style={{ padding: isMobileContext ? "16px 14px 100px" : "32px 40px 60px" }}>
                    {view === "today" && (
                        <TodayView
                            st={st} done={done} total={total} pct={pct}
                            weekDays={weekDays} today={today} flash={flash}
                            toggle={toggle} onAddHabit={() => setShowAdd(true)}
                            isMobile={isMobileContext}
                        />
                    )}
                    {view === "stats" && (
                        <StatsView
                            lvl={lvl} lvlPct={lvlPct} xp={st.xp} nxtLvl={nxtLvl}
                            streak={streak} perfectDays={perfectDays} totalChecks={totalChecks}
                            weekDays={weekDays} total={total}
                        />
                    )}
                    {view === "habits" && (
                        <HabitsView
                            st={st} allDays={allDays} total={total}
                            onAddHabit={() => setShowAdd(true)}
                            onAddSuggestion={(s) => setSt((prev) => ({ ...prev, habits: [...prev.habits, { ...s, id: "h_" + Date.now() }] }))}
                            onDelete={delHabit}
                            onFeedback={handleFeedback}
                            onAcceptProposal={handleAcceptProposal}
                            onDismissProposal={handleDismissProposal}
                            onAnalyze={runAnalysis}
                            analyzing={analyzing}
                        />
                    )}
                    {view === "review" && (
                        <ReflectView st={st} td={td} today={today} total={total} onNoteChange={updateNote} />
                    )}
                </div>
            )}
        </>
    );

    const modals = (isDesktopSheet) => (
        <>
            {showAdd && <AddHabitSheet nh={nh} setNh={setNh} onAdd={addHabit} onClose={() => setShowAdd(false)} isDesktop={isDesktopSheet} />}
            {celebrate && (
                <CelebrationModal
                    done={done} habits={st.habits} streak={streak} lvl={lvl}
                    onCoach={() => { setCelebrate(false); setView("coach"); }}
                    onClose={() => setCelebrate(false)}
                />
            )}
        </>
    );

    return (
        <>
            <style>{RESPONSIVE_CSS}</style>
            <Confetti active={confetti} />

            {/* DESKTOP */}
            <div className="ht-shell-desktop" style={{ minHeight: "100vh", background: "#f4f5f7", fontFamily: "system-ui,-apple-system,sans-serif" }}>
                <Sidebar name={st.name} greet={greet} streak={streak} xp={st.xp} lvl={lvl} lvlPct={lvlPct} nxtLvl={nxtLvl} view={view} onNavigate={setView} />
                <main style={{ flex: 1, overflowY: "auto", minWidth: 0 }}>
                    {viewContent(false)}
                </main>
                {modals(true)}
            </div>

            {/* MOBILE */}
            <div className="ht-shell-mobile" style={{ fontFamily: "system-ui,-apple-system,sans-serif", background: "#f4f5f7", minHeight: "100vh", position: "relative" }}>
                <Header name={st.name} greet={greet} streak={streak} xp={st.xp} lvl={lvl} lvlPct={lvlPct} nxtLvl={nxtLvl} />
                <NavBar view={view} onNavigate={setView} />
                {viewContent(true)}
                {modals(false)}
            </div>
        </>
    );
}