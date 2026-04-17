import { frDate } from "../utils/dateUtils";
import { BOOKING_URL, BOOKING_LABEL, WHATSAPP_TEMPLATES } from "../data/members";

const fillTemplate = (tpl, { date, names }) =>
  (tpl || "").replace(/\{date\}/g, date).replace(/\{names\}/g, names);

const DayPopup = ({ date, members, onClose, onRemove }) => {
  const totalCount = members.length;
  const isFete = totalCount >= 8;
  const isMatch = totalCount >= 4;
  const names = members.map(m => m.name).join(", ");
  const formattedDate = frDate(date);

  const defaultMatchMsg = `🎾 Padel booked for ${formattedDate}\n${names}`;
  const defaultFeteMsg = `🎉 DOUBLE COURT 🎉\nPadel booked for ${formattedDate}\nTwo courts! ${names}`;
  const whatsappMsg = isFete
    ? fillTemplate(WHATSAPP_TEMPLATES.feteMessage, { date: formattedDate, names }) || defaultFeteMsg
    : fillTemplate(WHATSAPP_TEMPLATES.matchMessage, { date: formattedDate, names }) || defaultMatchMsg;

  const shareWhatsApp = () => {
    const encoded = encodeURIComponent(whatsappMsg);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  };

  const firstFour = Math.min(totalCount, 4);
  const secondFour = Math.max(0, Math.min(totalCount - 4, 4));

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:10000,
      display:"flex", alignItems:"center", justifyContent:"center",
      background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background:"rgba(15,23,42,0.98)", borderRadius:20,
        border:`1px solid ${isFete ? "rgba(236,72,153,0.4)" : "rgba(99,102,241,0.2)"}`,
        padding:20, width:"min(88%,380px)",
        boxShadow:`0 24px 64px rgba(0,0,0,0.5)${isFete ? ", 0 0 40px rgba(236,72,153,0.15)" : ""}`,
      }}>
        <div style={{ textAlign:"center", marginBottom:12 }}>
          {isFete
            ? <div style={{ fontSize:28, animation:"feteGlow 0.8s ease-in-out infinite" }}>🎉🎾🎉</div>
            : <div style={{ fontSize:24 }}>🎾</div>
          }
          <div style={{
            fontFamily:"'Outfit',sans-serif", fontSize:18, fontWeight:800,
            color: isFete ? "#EC4899" : "#CBD5E1", marginTop:4,
          }}>
            {isFete ? "DOUBLE COURT !" : isMatch ? "Match time!" : frDate(date)}
          </div>
          {(isFete || isMatch) && (
            <div style={{ fontSize:12, color:"#64748B", marginTop:2 }}>{frDate(date)}</div>
          )}
        </div>

        <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", marginBottom:12 }}>
          {members.map(m => (
            <div key={m.name} style={{
              display:"flex", alignItems:"center", gap:4,
              padding:"4px 8px", borderRadius:99,
              background: m.isGhost ? "rgba(156,163,175,0.08)" : "rgba(255,255,255,0.05)",
              border: m.isGhost ? "1px dashed rgba(156,163,175,0.2)" : "1px solid rgba(255,255,255,0.1)",
              fontSize:12, color: m.isGhost ? "#6B7280" : "#CBD5E1",
              opacity: m.isGhost ? 0.6 : 1,
            }}>
              <span>{m.emoji}</span>
              <span>{m.name}</span>
              <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemove(m.name); }} style={{
                cursor:"pointer", color:"#475569", fontSize:10,
                marginLeft:2, padding:"0 4px",
                background:"none", border:"none", lineHeight:1,
              }}>✕</button>
            </div>
          ))}
        </div>

        <div style={{ marginBottom:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:"#475569", marginBottom:3 }}>
            <span>Court 1</span>
            <span>{firstFour}/4 {isMatch ? "🎾" : `${4 - firstFour} to go`}</span>
          </div>
          <div style={{ height:6, borderRadius:99, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
            <div style={{
              height:"100%", borderRadius:99,
              width:`${(firstFour / 4) * 100}%`,
              background: isMatch ? "linear-gradient(90deg,#10B981,#059669)" : "linear-gradient(90deg,#6366F1,#818CF8)",
              transition:"width 0.4s ease",
            }}/>
          </div>

          {totalCount > 4 && (
            <>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:"#475569", marginBottom:3, marginTop:8 }}>
                <span>Court 2</span>
                <span>{secondFour}/4 {isFete ? "🎉 DOUBLE COURT !" : `${4 - secondFour} to go`}</span>
              </div>
              <div style={{ height:6, borderRadius:99, background:"rgba(255,255,255,0.06)", overflow:"hidden" }}>
                <div style={{
                  height:"100%", borderRadius:99,
                  width:`${(secondFour / 4) * 100}%`,
                  background: isFete
                    ? "linear-gradient(90deg,#F4A261,#E63946,#EC4899,#7B2D8E,#2EC4B6)"
                    : "linear-gradient(90deg,#A78BFA,#7C3AED)",
                  transition:"width 0.4s ease",
                  boxShadow: isFete ? "0 0 8px rgba(236,72,153,0.5)" : "none",
                }}/>
              </div>
            </>
          )}
        </div>

        {isMatch && (
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <div style={{
              background:"rgba(37,211,102,0.05)", border:"1px solid rgba(37,211,102,0.2)",
              borderRadius:12, padding:"10px 12px", fontSize:12, color:"#CBD5E1",
              lineHeight:1.5, whiteSpace:"pre-wrap", fontFamily:"'DM Sans',sans-serif",
            }}>
              {whatsappMsg}
            </div>

            <button onClick={shareWhatsApp} style={{
              width:"100%", padding:"10px 0", borderRadius:12,
              background: "linear-gradient(135deg,#25D366,#128C7E)",
              border:"none", color:"#fff", fontSize:13, fontWeight:700,
              cursor:"pointer", transition:"all 0.2s",
              boxShadow:"0 4px 16px rgba(37,211,102,0.3)",
              display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            }}>
              <span style={{ fontSize:18 }}>💬</span> Share on WhatsApp
            </button>

            {BOOKING_URL && (
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" style={{
                display:"block", width:"100%", padding:"10px 0", borderRadius:12, boxSizing:"border-box",
                background:"rgba(16,185,129,0.15)", border:"1px solid rgba(16,185,129,0.3)",
                color:"#10B981", fontSize:13, fontWeight:700,
                cursor:"pointer", textAlign:"center", textDecoration:"none",
              }}>
                🎾 {BOOKING_LABEL}
              </a>
            )}
          </div>
        )}

        <button onClick={onClose} style={{
          marginTop:10, width:"100%", padding:"8px 0", borderRadius:10,
          background:"transparent", border:"1px solid rgba(71,85,105,0.3)",
          color:"#475569", fontSize:12, cursor:"pointer",
        }}>Close</button>
      </div>
    </div>
  );
};

export default DayPopup;
