import { MEMBERS, GHOSTS } from "../data/members";

const MemberPicker = ({ onPick }) => {
  return (
    <div style={{
      position:"fixed", inset:0, zIndex:99999,
      display:"flex", alignItems:"center", justifyContent:"center",
      background:"linear-gradient(170deg,#0C0F1A 0%,#141829 50%,#0C0F1A 100%)",
      fontFamily:"'DM Sans',sans-serif",
    }}>
      <div style={{
        background:"rgba(12,15,26,0.95)", backdropFilter:"blur(24px)",
        borderRadius:24, border:"1px solid rgba(99,102,241,0.15)",
        padding:"32px 28px", width:"min(90%,360px)",
        boxShadow:"0 24px 64px rgba(0,0,0,0.5)",
        textAlign:"center",
      }}>
        <div style={{ fontSize:40, marginBottom:8 }}>🎾</div>
        <h1 style={{
          fontFamily:"'Outfit',sans-serif", fontSize:24, fontWeight:800, margin:"0 0 4px",
          background:"linear-gradient(135deg,#6366F1,#A78BFA,#EC4899)",
          WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
        }}>
          Padel Squad
        </h1>
        <p style={{ color:"#64748B", fontSize:13, marginBottom:20 }}>
          Qui es-tu ?
        </p>

        <div style={{ display:"flex", flexWrap:"wrap", gap:10, justifyContent:"center", marginBottom:20 }}>
          {MEMBERS.map(m => (
            <button key={m.name} onClick={() => onPick(m.name)} style={{
              display:"flex", flexDirection:"column", alignItems:"center", gap:4,
              padding:"12px 10px", borderRadius:16, width:72,
              background:`radial-gradient(circle at 30% 30%,${m.color}22,${m.color}08)`,
              border:`2px solid ${m.color}44`,
              cursor:"pointer", transition:"all 0.2s",
            }}>
              <span style={{ fontSize:28 }}>{m.emoji}</span>
              <span style={{ fontSize:10, fontWeight:600, color:"#CBD5E1" }}>{m.name}</span>
            </button>
          ))}
        </div>

        <p style={{ color:"#475569", fontSize:10, marginBottom:8 }}>
          👻 Fantômes (on sait jamais...)
        </p>
        <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
          {GHOSTS.map(m => (
            <button key={m.name} onClick={() => onPick(m.name)} style={{
              display:"flex", flexDirection:"column", alignItems:"center", gap:3,
              padding:"8px 8px", borderRadius:12, width:64,
              background:"rgba(156,163,175,0.05)",
              border:"1.5px dashed rgba(156,163,175,0.15)",
              cursor:"pointer", transition:"all 0.2s", opacity:0.6,
            }}>
              <span style={{ fontSize:22 }}>{m.emoji}</span>
              <span style={{ fontSize:9, fontWeight:600, color:"#6B7280", fontStyle:"italic" }}>{m.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MemberPicker;
