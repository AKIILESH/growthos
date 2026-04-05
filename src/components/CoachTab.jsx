import { useState, useEffect, useRef } from "react";
import AiMessage from "./AiMessage";
import { callClaude, buildContext, callGroqJSON } from "../api";

const QUICK = [
  "How am I actually doing?",
  "What habit should I add next?",
  "Why am I struggling to stay consistent?",
  "Analyse my weakest area",
  "Give me a pep talk",
  "What patterns do you see?",
];

export default function CoachTab({ st, isMobile, onAddHabit }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hey! I'm your personal growth coach. I know your habits, your streak, your journal — everything. Ask me anything. I can analyse your patterns, suggest new habits, or just give you a pep talk. What's on your mind?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamText, setStreamText] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const streamRef = useRef("");
  const addedHabitTemp = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText]);

  useEffect(() => {
    streamRef.current = streamText;
  }, [streamText]);

  const send = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    streamRef.current = "";
    setStreamText("");
    addedHabitTemp.current = null;

    const system = `You are a highly empathetic, insightful personal growth coach embedded in a habit tracking app.

Be warm, direct, and specific — always reference their actual data. Don't be generic. If they've been struggling, acknowledge it honestly. If they're doing well, celebrate it specifically. Keep responses concise (2-4 short paragraphs max).

User context:
${buildContext(st)}`;

    const apiMessages = [...messages, userMsg]
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role, content: m.text }));

    // Parallel Background Intent Evaluator
    const intentSystem = `You are an intent analyzer. Evaluate the conversation and decide if a new habit, routine, or skill to learn was just explicitly requested or confirmed by the user in their LATEST message.
If they just asked to start a habit, or confirmed they want to add a suggested habit, return ONLY a valid JSON object:
{ "add": true, "habit": {"name":"Short name","desc":"Very short description","cat":"mind"|"body"|"soul"|"skill","difficulty":"easy"|"medium"|"hard","icon":"emoji"} }
If they do not, return ONLY: { "add": false }`;
    const recentContext = apiMessages.slice(-4); // provide last 4 messages for context (e.g. knowing what 'yes please' means)
    callGroqJSON(recentContext, intentSystem)
      .then(res => {
        if (res?.add && res?.habit && onAddHabit) {
           onAddHabit(res.habit);
           setMessages(prev => {
             const newMsgs = [...prev];
             const last = newMsgs[newMsgs.length - 1];
             if (last.role === "assistant") {
               newMsgs[newMsgs.length - 1] = { ...last, text: last.text + `\n\n*(Automatically added "${res.habit.name}" to your habits!)*` };
             } else {
               addedHabitTemp.current = res.habit.name;
             }
             return newMsgs;
           });
        }
      }).catch(e => console.error("Intent parsing failed:", e));

    try {
      const final = await callClaude(apiMessages, system, (chunk) => {
        streamRef.current = chunk;
        setStreamText(chunk);
      });
      
      let cleanText = streamRef.current || final;
      if (addedHabitTemp.current) {
        cleanText += `\n\n*(Automatically added "${addedHabitTemp.current}" to your habits!)*`;
        addedHabitTemp.current = null;
      }
      
      setMessages((prev) => [...prev, { role: "assistant", text: cleanText }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "Sorry, I couldn't connect right now." }]);
    } finally {
      setLoading(false);
      setStreamText("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: isMobile ? "calc(100vh - 148px)" : "100vh" }}>
      {/* Desktop header bar */}
      {!isMobile && (
        <div style={{ padding: "24px 40px 16px", borderBottom: "1px solid #f0f0f0", background: "#fff" }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#111827" }}>✦ AI Coach</div>
          <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>Your personal growth coach with full context of your data</div>
        </div>
      )}
      {/* messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "16px 14px 8px" : "24px 40px 8px" }}>
        <div style={{ maxWidth: isMobile ? "none" : 680, margin: isMobile ? undefined : "0 auto" }}>
        {messages.map((m, i) => (
          <AiMessage key={i} text={m.text} isUser={m.role === "user"} isStreaming={false} />
        ))}
        {loading && streamText && <AiMessage text={streamText} isUser={false} isStreaming={true} />}
        {loading && !streamText && (
          <div style={{ display: "flex", gap: 8, padding: "10px 14px", alignItems: "center" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>✦</div>
            <div style={{ display: "flex", gap: 4 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#c7d2fe", animation: `bounce 1s ${i * 0.15}s infinite` }} />
              ))}
            </div>
          </div>
        )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* quick prompts */}
      {messages.length <= 2 && (
        <div style={{ padding: isMobile ? "0 14px 10px" : "0 40px 10px", overflowX: "auto", display: "flex", gap: 8, scrollbarWidth: "none" }}>
          {QUICK.map((q, i) => (
            <button key={i} onClick={() => send(q)} style={{
              flexShrink: 0, padding: "7px 14px", borderRadius: 20, border: "1px solid #e5e7eb",
              background: "#fff", fontSize: 12, color: "#374151", cursor: "pointer", fontFamily: "inherit",
              whiteSpace: "nowrap", transition: "all 0.2s",
            }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.color = "#6366f1"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#374151"; }}>
              {q}
            </button>
          ))}
        </div>
      )}

      {/* input */}
      <div style={{ padding: isMobile ? "10px 14px 20px" : "10px 40px 28px", borderTop: "1px solid #f0f0f0", background: "#fff", display: "flex", gap: 10 }}>
        <div style={{ maxWidth: isMobile ? "none" : 680, margin: isMobile ? undefined : "0 auto", display: "flex", gap: 10, flex: 1 }}>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
          placeholder="Ask your coach anything..."
          disabled={loading}
          style={{
            flex: 1, padding: "10px 14px", borderRadius: 22, border: "1.5px solid #e5e7eb",
            fontSize: 14, fontFamily: "inherit", outline: "none", background: "#fafafa", transition: "border 0.2s",
          }}
          onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
          onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
        />
        <button onClick={() => send(input)} disabled={!input.trim() || loading} style={{
          width: 40, height: 40, borderRadius: "50%", border: "none",
          background: input.trim() && !loading ? "#6366f1" : "#e5e7eb",
          color: input.trim() && !loading ? "#fff" : "#9ca3af",
          cursor: input.trim() && !loading ? "pointer" : "default",
          fontSize: 16, flexShrink: 0, transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center",
        }}>↑</button>
        </div>
      </div>

      <style>{`
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
      `}</style>
    </div>
  );
}
