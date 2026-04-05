export default function AiMessage({ text, isUser, isStreaming }) {
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: 12 }}>
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: "50%",
          background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, marginRight: 8, flexShrink: 0, marginTop: 2,
        }}>
          ✦
        </div>
      )}
      <div style={{
        maxWidth: "80%", padding: "10px 14px",
        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        background: isUser ? "#6366f1" : "#fff",
        color: isUser ? "#fff" : "#111827",
        fontSize: 13, lineHeight: 1.65,
        boxShadow: isUser ? "none" : "0 1px 4px rgba(0,0,0,0.08)",
        border: isUser ? "none" : "1px solid #f0f0f0",
        whiteSpace: "pre-wrap",
      }}>
        {text}
        {isStreaming && (
          <span style={{
            display: "inline-block", width: 6, height: 12,
            background: "#6366f1", borderRadius: 2, marginLeft: 4,
            animation: "blink 1s infinite",
          }} />
        )}
      </div>
    </div>
  );
}
