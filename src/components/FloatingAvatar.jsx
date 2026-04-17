import { useState, useEffect, useRef } from "react";

const FloatingAvatar = ({ member, position, index, isGrabbed, isDragging, onDragStart, onDragEnd, onTouchStart, collisionEvent }) => {
  const m = member;
  const mobile = window.innerWidth < 600;
  const size = mobile ? 40 : 52;
  const half = size / 2;

  const [undecidedPhase, setUndecidedPhase] = useState(true);
  useEffect(() => {
    if (m.trait !== "undecided") return;
    const interval = setInterval(() => setUndecidedPhase(p => !p), 2000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, [m.trait]);

  const [angryMood, setAngryMood] = useState("happy");
  const angryMoodTimer = useRef(null);

  useEffect(() => {
    if (m.trait !== "angry") return;
    const check = setInterval(() => {
      setAngryMood(prev => {
        if (prev === "happy" && Math.random() < 0.08) return "angry";
        return prev;
      });
    }, 2000);
    return () => clearInterval(check);
  }, [m.trait]);

  useEffect(() => {
    if (m.trait !== "angry" || angryMood !== "angry") return;
    const t = setTimeout(() => setAngryMood("happy"), 4000 + Math.random() * 2000);
    angryMoodTimer.current = t;
    return () => clearTimeout(t);
  }, [angryMood, m.trait]);

  const [showBubble, setShowBubble] = useState(null);
  const lastCollisionTime = useRef(null);

  useEffect(() => {
    if (m.trait !== "angry" || !collisionEvent) return;
    if (lastCollisionTime.current === collisionEvent.time) return;
    lastCollisionTime.current = collisionEvent.time;

    if (m.soothedBy && collisionEvent.partnerName === m.soothedBy) {
      setShowBubble("heart");
      setAngryMood("happy");
      if (angryMoodTimer.current) clearTimeout(angryMoodTimer.current);
    } else if (angryMood === "angry") {
      setShowBubble("angry");
    }

    const t = setTimeout(() => setShowBubble(null), 1400);
    return () => clearTimeout(t);
  }, [collisionEvent, m.trait, m.soothedBy, angryMood]);

  let displayEmoji = m.emoji;
  if (m.trait === "car") displayEmoji = "🚗";
  if (m.trait === "angry") {
    displayEmoji = angryMood === "angry" ? "😤" : "💛";
  }
  if (m.trait === "undecided") displayEmoji = undecidedPhase ? "💙" : "👻";

  // Custom border/background per trait
  const getTraitStyles = () => {
    if (m.isGhost) return {
      background: "radial-gradient(circle,rgba(156,163,175,0.15) 0%,rgba(156,163,175,0.04) 70%)",
      border: "1.5px dashed rgba(156,163,175,0.3)",
      animation: isGrabbed ? "none" : `ghostDrift ${3.5 + index * 0.4}s ease-in-out infinite,ghostGlow 4s ease-in-out infinite`,
    };

    const base = {
      background: isGrabbed
        ? `radial-gradient(circle at 30% 30%,${m.color}55,${m.color}22)`
        : `radial-gradient(circle at 30% 30%,${m.color}33,${m.color}11)`,
      border: `2px solid ${isGrabbed ? m.color + '88' : m.color + '44'}`,
      boxShadow: isGrabbed
        ? `0 0 24px ${m.color}44, 0 6px 20px rgba(0,0,0,0.3)`
        : `0 3px 16px ${m.color}22`,
      animation: isGrabbed ? "none" : `bob ${4 + (index % 3)}s ease-in-out infinite`,
    };

    switch (m.trait) {
      case "car":
        return {
          ...base,
          background: isGrabbed
            ? "radial-gradient(circle at 30% 30%, #1a6bff55, #0044cc22)"
            : "radial-gradient(circle at 30% 30%, #1a6bff33, #0044cc11)",
          border: `2px solid ${isGrabbed ? '#4a9eff88' : '#1a6bff44'}`,
          boxShadow: isGrabbed
            ? "0 0 24px rgba(26,107,255,0.3), 0 6px 20px rgba(0,0,0,0.3)"
            : "0 3px 16px rgba(26,107,255,0.15)",
        };
      case "angry":
        if (angryMood === "angry") {
          return {
            ...base,
            background: isGrabbed
              ? "radial-gradient(circle at 30% 30%, #ff4a4a55, #cc220022)"
              : "radial-gradient(circle at 30% 30%, #ff4a4a22, #cc220011)",
            border: `2px solid ${isGrabbed ? '#ff6b6b88' : '#ff4a4a44'}`,
            animation: isGrabbed ? "none" : `rumble 0.3s ease-in-out infinite, bob ${4 + (index % 3)}s ease-in-out infinite`,
          };
        }
        return base;
      case "undecided":
        return {
          ...base,
          animation: isGrabbed ? "none" : `rumble 0.5s ease-in-out infinite, bob ${4 + (index % 3)}s ease-in-out infinite`,
          opacity: undecidedPhase ? 1 : 0.6,
        };
      case "slow":
        return {
          ...base,
          animation: isGrabbed ? "none" : `bob ${7 + (index % 3)}s ease-in-out infinite`,
        };
      case "fast":
        return {
          ...base,
          animation: isGrabbed ? "none" : `bob ${2.5 + (index % 2)}s ease-in-out infinite`,
        };
      default:
        return base;
    }
  };

  const bubbleColor = showBubble === "heart" ? "rgba(236,72,153,0.9)" : "rgba(244,162,97,0.9)";
  const bubbleText = showBubble === "heart" ? "❤️" : "ARGH !";

  return (
    <div
      draggable
      onDragStart={e => onDragStart(m, e)}
      onDragEnd={onDragEnd}
      onTouchStart={e => { e.preventDefault(); onTouchStart(m, e); }}
      style={{
        position: "absolute", left: position.x - half, top: position.y - half,
        width: size, height: size, borderRadius: m.trait === "car" ? "30%" : "50%",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: 0, fontSize: mobile ? 14 : 18, zIndex: isGrabbed ? 200 : 10,
        opacity: isDragging ? 0.3 : isGrabbed ? 0.85 : 1,
        cursor: isGrabbed ? "grabbing" : "grab",
        userSelect: "none", WebkitUserSelect: "none", touchAction: "none",
        transition: "transform 0.15s, box-shadow 0.15s",
        transform: isGrabbed ? "scale(1.2)" : "scale(1)",
        ...getTraitStyles(),
      }}
    >
      <span style={{ lineHeight: 1 }}>{displayEmoji}</span>
      <span style={{
        fontSize: mobile ? 7 : 8, fontWeight: 700, lineHeight: 1,
        color: m.isGhost ? "rgba(156,163,175,0.8)" : "rgba(226,232,240,0.85)",
        whiteSpace: "nowrap",
        fontStyle: m.isGhost ? "italic" : "normal",
        marginTop: 1,
        textShadow: "0 1px 3px rgba(0,0,0,0.8)",
      }}>{m.name}</span>

      {/* Speech bubble on collision */}
      {showBubble && (
        <div style={{
          position: "absolute",
          top: -28,
          left: "50%",
          transform: "translateX(-50%)",
          background: bubbleColor,
          color: "#fff",
          fontSize: showBubble === "heart" ? (mobile ? 12 : 14) : (mobile ? 7 : 9),
          fontWeight: 800,
          padding: "3px 8px",
          borderRadius: 8,
          whiteSpace: "nowrap",
          pointerEvents: "none",
          animation: "putainPop 1.2s ease-out forwards",
          zIndex: 300,
          boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        }}>
          {bubbleText}
          <div style={{
            position: "absolute",
            bottom: -4,
            left: "50%",
            transform: "translateX(-50%)",
            width: 0, height: 0,
            borderLeft: "5px solid transparent",
            borderRight: "5px solid transparent",
            borderTop: `5px solid ${bubbleColor}`,
          }} />
        </div>
      )}
    </div>
  );
};

export default FloatingAvatar;
