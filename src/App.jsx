import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { ALL } from "./data/members";
import { dateKey } from "./utils/dateUtils";
import { useFloating } from "./hooks/useFloating";
import { useAssignments } from "./hooks/useAssignments";
import Fireworks from "./components/Fireworks";
import Confetti from "./components/Confetti";
import Toast from "./components/Toast";
import DayPopup from "./components/DayPopup";
import FloatingAvatar from "./components/FloatingAvatar";
import Calendar from "./components/Calendar";
import QuoteTicker from "./components/QuoteTicker";

export default function App() {
  const now = new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [celebDay, setCelebDay] = useState(null);
  const [feteDay, setFeteDay] = useState(null);
  const [popup, setPopup] = useState(null);
  const [toast, setToast] = useState(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [calRect, setCalRect] = useState(null);
  const containerRef = useRef(null);
  const calRef = useRef(null);
  const dayRefs = useRef({});
  const [touchDrag, setTouchDrag] = useState(null);
  const [dragOverKey, setDragOverKey] = useState(null);
  const [lastDrop, setLastDrop] = useState(null);
  const [grabbedMember, setGrabbedMember] = useState(null);

  // Firebase assignments
  const { assignments, subscribeMonth, addMember, removeMember } = useAssignments();

  useEffect(() => {
    const cleanup = subscribeMonth(viewYear, viewMonth);
    return cleanup;
  }, [viewYear, viewMonth, subscribeMonth]);

  // Measure container & calendar
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        const r = containerRef.current.getBoundingClientRect();
        setSize({ w: r.width, h: r.height });
      }
      if (calRef.current && containerRef.current) {
        const r = calRef.current.getBoundingClientRect();
        const cr = containerRef.current.getBoundingClientRect();
        setCalRect({ left: r.left - cr.left, top: r.top - cr.top, right: r.right - cr.left, bottom: r.bottom - cr.top });
      }
    };
    measure();
    const t = setTimeout(measure, 300);
    window.addEventListener("resize", measure);
    return () => { window.removeEventListener("resize", measure); clearTimeout(t); };
  }, [viewMonth, viewYear]);

  const { positions, collisionEvents } = useFloating(ALL.length, size, calRect, ALL);

  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); } else setViewMonth(m => m - 1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); } else setViewMonth(m => m + 1); };

  const addToDay = useCallback(async (key, member) => {
    const prevList = assignments[key] || [];
    if (prevList.find(m => m.name === member.name)) return;
    const newCount = await addMember(key, member);
    const prevCount = prevList.length;

    if (newCount === 4 && prevCount < 4) {
      setCelebDay(key); setTimeout(() => setCelebDay(null), 2500);
    }
    if (newCount === 8 && prevCount < 8) {
      setFeteDay(key); setTimeout(() => setFeteDay(null), 3500);
    }

    setLastDrop({ key, time: Date.now() });
    setTimeout(() => setLastDrop(null), 400);
  }, [assignments, addMember]);

  const removeFromDay = useCallback(async (key, name) => {
    await removeMember(key, name);
  }, [removeMember]);

  const handleDragStart = useCallback((member, e) => {
    if (e.dataTransfer) {
      e.dataTransfer.setData("text/plain", member.name);
      e.dataTransfer.effectAllowed = "copy";
      const blank = document.createElement("canvas");
      blank.width = 1; blank.height = 1;
      e.dataTransfer.setDragImage(blank, 0, 0);
    }
    window.__dragMember = member;
    setGrabbedMember(member.name);
  }, []);

  const handleDragEnd = useCallback(() => {
    setGrabbedMember(null);
    setDragOverKey(null);
  }, []);

  const handleDragOver = useCallback((key, e) => {
    e.preventDefault();
    setDragOverKey(key);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverKey(null);
  }, []);

  const handleDrop = useCallback((key, e) => {
    e.preventDefault();
    setDragOverKey(null);
    setGrabbedMember(null);
    if (window.__dragMember) { addToDay(key, window.__dragMember); window.__dragMember = null; }
  }, [addToDay]);

  const handleTouchStart = useCallback((member, e) => {
    const t = e.touches[0];
    setTouchDrag({ member, curX: t.clientX, curY: t.clientY });
    setGrabbedMember(member.name);
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!touchDrag) return;
    e.preventDefault();
    const t = e.touches[0];
    setTouchDrag(prev => prev ? { ...prev, curX: t.clientX, curY: t.clientY } : null);

    for (const [key, el] of Object.entries(dayRefs.current)) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom) {
        setDragOverKey(key);
        return;
      }
    }
    setDragOverKey(null);
  }, [touchDrag]);

  const handleTouchEnd = useCallback(() => {
    if (!touchDrag) return;
    const { member, curX, curY } = touchDrag;
    for (const [key, el] of Object.entries(dayRefs.current)) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (curX >= r.left && curX <= r.right && curY >= r.top && curY <= r.bottom) { addToDay(key, member); break; }
    }
    setTouchDrag(null);
    setGrabbedMember(null);
    setDragOverKey(null);
  }, [touchDrag, addToDay]);

  useEffect(() => {
    if (!touchDrag) return;
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", () => { setTouchDrag(null); setGrabbedMember(null); setDragOverKey(null); });
    return () => {
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", () => { });
    };
  }, [touchDrag, handleTouchMove, handleTouchEnd]);

  // Parse popup date from key
  const popupDate = popup ? (() => {
    const [y, m, d] = popup.split("-").map(Number);
    return new Date(y, m - 1, d);
  })() : null;

  // Stars background (must be before early return to preserve hook order)
  const stars = useMemo(() => Array.from({ length: 40 }, (_, i) => (
    <div key={i} style={{ position: "absolute", left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: 1.5, height: 1.5, borderRadius: "50%", background: `rgba(148,163,184,${0.08 + Math.random() * 0.12})`, pointerEvents: "none" }} />
  )), []);

  return (
    <div ref={containerRef} style={{
      width: "100%", height: "100dvh", position: "relative", overflow: "hidden",
      background: "linear-gradient(170deg,#0C0F1A 0%,#141829 50%,#0C0F1A 100%)",
      fontFamily: "'DM Sans',sans-serif", touchAction: "none",
    }}>
      <Confetti active={!!celebDay} />
      <Fireworks active={!!feteDay} />
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
      {popup && popupDate && (
        <DayPopup
          date={popupDate}
          members={assignments[popup] || []}
          onClose={() => setPopup(null)}
          onRemove={name => removeFromDay(popup, name)}
        />
      )}

      <QuoteTicker />

      {/* Stars */}
      {stars}

      {/* Floating avatars */}
      {positions.map((p, i) => {
        const m = ALL[i];
        if (!p) return null;
        return (
          <FloatingAvatar
            key={m.name}
            member={m}
            position={p}
            index={i}
            isGrabbed={grabbedMember === m.name}
            isDragging={touchDrag?.member.name === m.name}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onTouchStart={handleTouchStart}
            collisionEvent={collisionEvents[i]}
          />
        );
      })}

      {/* Touch ghost */}
      {touchDrag && (
        <div style={{
          position: "fixed", left: touchDrag.curX - 28, top: touchDrag.curY - 34,
          width: 56, height: 56, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 28, zIndex: 9999, pointerEvents: "none",
          background: "rgba(255,255,255,0.08)", border: "2px solid rgba(255,255,255,0.3)",
          boxShadow: "0 0 30px rgba(99,102,241,0.3), 0 8px 32px rgba(0,0,0,0.3)",
          transform: "scale(1.2)",
        }}>
          <span>{touchDrag.member.emoji}</span>
          <span style={{ position: "absolute", bottom: -16, fontSize: 10, fontWeight: 700, color: "#E2E8F0", whiteSpace: "nowrap", textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>{touchDrag.member.name}</span>
        </div>
      )}

      {/* Calendar */}
      <Calendar
        ref={calRef}
        viewMonth={viewMonth}
        viewYear={viewYear}
        onPrevMonth={prevMonth}
        onNextMonth={nextMonth}
        assignments={assignments}
        dragOverKey={dragOverKey}
        lastDrop={lastDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onCellClick={key => { if ((assignments[key] || []).length > 0) setPopup(key); }}
        dayRefs={dayRefs}
      />
    </div>
  );
}
