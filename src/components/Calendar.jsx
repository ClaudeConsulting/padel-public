import { useMemo, forwardRef } from "react";
import { MONTH_NAMES, DAY_HEADERS, dateKey, getMonthGrid } from "../utils/dateUtils";
import ProgressBar from "./ProgressBar";

const Calendar = forwardRef(({
  viewMonth, viewYear, onPrevMonth, onNextMonth,
  assignments, dragOverKey, lastDrop,
  onDragOver, onDragLeave, onDrop, onCellClick, dayRefs,
}, ref) => {
  const now = new Date();
  const grid = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const isToday = d => d && d.toDateString() === now.toDateString();
  const isWeekend = d => d && (d.getDay()===0||d.getDay()===6);
  const isPast = d => { if(!d)return false; const t=new Date();t.setHours(0,0,0,0);return d<t; };

  return (
    <div ref={ref} style={{
      position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)",
      width: window.innerWidth < 600 ? "min(78%,340px)" : "min(92%,420px)",
      maxHeight: window.innerWidth < 600 ? "min(70%,480px)" : "min(82%,580px)",
      zIndex:20, display:"flex", flexDirection:"column",
      background:"rgba(12,15,26,0.92)", backdropFilter:"blur(24px)",
      borderRadius:20, border:"1px solid rgba(99,102,241,0.12)",
      boxShadow:"0 24px 64px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.03)",
      overflow:"hidden",
    }}>
      {/* Header */}
      <div style={{padding:"14px 16px 10px",flexShrink:0,textAlign:"center"}}>
        <span style={{fontSize:24,display:"inline-block",animation:"racketSwing 2.5s ease-in-out infinite"}}>🎾</span>
        <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:20,fontWeight:800,margin:"2px 0",background:"linear-gradient(135deg,#6366F1,#A78BFA,#EC4899)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
          Padel Squad
        </h1>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:6}}>
          <button onClick={onPrevMonth} style={{background:"rgba(99,102,241,0.1)",border:"1px solid rgba(99,102,241,0.2)",borderRadius:10,width:36,height:36,color:"#A5B4FC",fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>{"\u25C0"}</button>
          <span style={{fontFamily:"'Outfit',sans-serif",fontSize:16,fontWeight:700,color:"#CBD5E1"}}>{MONTH_NAMES[viewMonth]} {viewYear}</span>
          <button onClick={onNextMonth} style={{background:"rgba(99,102,241,0.1)",border:"1px solid rgba(99,102,241,0.2)",borderRadius:10,width:36,height:36,color:"#A5B4FC",fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>{"\u25B6"}</button>
        </div>
      </div>

      {/* Day headers */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,padding:"0 10px",marginBottom:3}}>
        {DAY_HEADERS.map(d=>(
          <div key={d} style={{textAlign:"center",fontSize:9,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:"0.06em"}}>{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div style={{overflow:"auto",padding:"0 10px 12px",flex:1}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
          {grid.map((date, idx) => {
            if (!date) return <div key={`e${idx}`} style={{minHeight:52}}/>;
            const key = dateKey(date);
            const dayMs = assignments[key] || [];
            const totalCount = dayMs.length;
            const isFete = totalCount >= 8;
            const isMatch = totalCount >= 4;
            const today = isToday(date);
            const weekend = isWeekend(date);
            const past = isPast(date);
            const isDragOver = dragOverKey === key;
            const justDropped = lastDrop && lastDrop.key === key;
            return (
              <div key={key}
                ref={el => (dayRefs.current[key] = el)}
                className={`day-cell${isDragOver ? " drag-over" : ""}${justDropped ? " just-dropped" : ""}`}
                onDragOver={e => onDragOver(key, e)}
                onDragLeave={onDragLeave}
                onDrop={e => onDrop(key, e)}
                onClick={() => dayMs.length > 0 && onCellClick(key)}
                style={{
                  position:"relative", minHeight:52, borderRadius:10, padding:"4px 3px 5px",
                  background: isFete ? "rgba(236,72,153,0.07)"
                    : isMatch ? "rgba(16,185,129,0.07)"
                    : today ? "rgba(99,102,241,0.07)"
                    : "rgba(30,41,59,0.2)",
                  border:`1.5px solid ${
                    isFete ? "rgba(236,72,153,0.35)"
                    : isMatch ? "rgba(16,185,129,0.3)"
                    : today ? "rgba(99,102,241,0.35)"
                    : "rgba(51,65,85,0.2)"
                  }`,
                  opacity: past ? 0.4 : 1,
                  boxShadow: isFete ? "0 0 16px rgba(236,72,153,0.1)" : "none",
                }}
              >
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
                  <span style={{fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:800,
                    color:today?"#818CF8":weekend?"#A78BFA":"#94A3B8"}}>
                    {date.getDate()}
                  </span>
                  {isFete && <span style={{fontSize:8,animation:"feteGlow 0.8s infinite"}}>🎉</span>}
                  {!isFete && isMatch && <span style={{fontSize:7,fontWeight:800,color:"#10B981"}}>🎾</span>}
                </div>

                <div style={{display:"flex",flexWrap:"wrap",gap:2,justifyContent:"center"}}>
                  {dayMs.slice(0,6).map(m=>(
                    <div key={m.name} className="mini-av" style={{
                      width:18,height:18,borderRadius:"50%",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontSize:10,
                      background:m.isGhost?"rgba(156,163,175,0.1)":"rgba(255,255,255,0.05)",
                      border:m.isGhost?"1px dashed rgba(156,163,175,0.2)":"1px solid rgba(255,255,255,0.1)",
                      opacity:m.isGhost?0.55:1,
                    }}>{m.emoji}</div>
                  ))}
                  {dayMs.length > 6 && (
                    <div style={{width:18,height:18,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:"#64748B",background:"rgba(51,65,85,0.3)"}}>
                      +{dayMs.length-6}
                    </div>
                  )}
                </div>

                {totalCount > 0 && <ProgressBar count={totalCount} />}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{textAlign:"center",padding:"5px 0 9px",fontSize:9,color:"#334155",fontStyle:"italic"}}>
        drag a player → tap a cell for details
      </div>
    </div>
  );
});

Calendar.displayName = "Calendar";

export default Calendar;
