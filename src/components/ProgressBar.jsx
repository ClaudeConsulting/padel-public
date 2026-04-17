const ProgressBar = ({ count }) => {
  const firstFour = Math.min(count, 4);
  const secondFour = Math.max(0, Math.min(count - 4, 4));
  const isMatch = count >= 4;
  const isFete = count >= 8;
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display:"flex", alignItems:"center", gap: 2 }}>
        <div style={{
          flex:1, height: 3, borderRadius: 99,
          background: "rgba(255,255,255,0.06)", overflow: "hidden",
        }}>
          <div style={{
            height: "100%", width: `${(firstFour / 4) * 100}%`, borderRadius: 99,
            background: isMatch
              ? "linear-gradient(90deg,#10B981,#059669)"
              : "linear-gradient(90deg,#6366F1,#818CF8)",
            transition: "width 0.4s ease",
          }}/>
        </div>
        <span style={{ fontSize: 7, color: isMatch ? "#10B981" : "#64748B", fontWeight: 700, whiteSpace:"nowrap" }}>
          {firstFour}/4
        </span>
      </div>

      {count > 4 && (
        <div style={{ display:"flex", alignItems:"center", gap: 2, marginTop: 2 }}>
          <div style={{
            flex:1, height: 3, borderRadius: 99,
            background: "rgba(255,255,255,0.06)", overflow: "hidden",
          }}>
            <div style={{
              height: "100%", width: `${(secondFour / 4) * 100}%`, borderRadius: 99,
              background: isFete
                ? "linear-gradient(90deg,#F4A261,#E63946,#EC4899,#7B2D8E)"
                : "linear-gradient(90deg,#A78BFA,#7C3AED)",
              transition: "width 0.4s ease",
              boxShadow: isFete ? "0 0 6px rgba(236,72,153,0.6)" : "none",
            }}/>
          </div>
          <span style={{ fontSize: 6, whiteSpace:"nowrap", fontWeight:700 }}>
            {isFete
              ? <span style={{ color:"#EC4899", animation:"feteGlow 0.8s infinite" }}>🎉</span>
              : <span style={{ color:"#A78BFA" }}>{secondFour}/4</span>
            }
          </span>
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
