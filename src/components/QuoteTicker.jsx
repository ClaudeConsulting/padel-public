import { useState, useEffect, useMemo } from "react";
import { QUOTES } from "../data/quotes";

// "slide" = sliding out left, "enter" = sliding in from right, "show" = visible
const QuoteTicker = () => {
  const shuffled = useMemo(() => [...QUOTES].sort(() => Math.random() - 0.5), []);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState("enter"); // "show", "slide", "enter"

  useEffect(() => {
    if (phase === "enter") {
      // Let it settle, then switch to "show"
      const t = setTimeout(() => setPhase("show"), 50);
      return () => clearTimeout(t);
    }

    if (phase === "show") {
      const current = shuffled[index];
      const readTime = current.text.length > 200 ? 15000 : 10000;
      const t = setTimeout(() => setPhase("slide"), readTime);
      return () => clearTimeout(t);
    }

    if (phase === "slide") {
      // After slide-out finishes, go to next quote
      const t = setTimeout(() => {
        setIndex(i => (i + 1) % shuffled.length);
        setPhase("enter");
      }, 500);
      return () => clearTimeout(t);
    }
  }, [phase, index, shuffled]);

  const quote = shuffled[index];
  const mobile = window.innerWidth < 600;

  // Truncate long quotes on mobile to avoid overlapping the calendar
  const displayText = mobile && quote.text.length > 120
    ? quote.text.substring(0, 120) + "..."
    : quote.text;

  const translateX = phase === "enter" ? "100%" : phase === "slide" ? "-100%" : "0%";
  const opacity = phase === "show" ? 1 : 0;

  return (
    <div style={{
      position: "absolute", top: 6, left: "50%", transform: "translateX(-50%)",
      zIndex: 15, width: mobile ? "min(75%, 300px)" : "min(85%, 380px)",
      textAlign: "center", pointerEvents: "none",
      overflow: "hidden",
    }}>
      <div style={{
        padding: "6px 14px",
        transform: `translateX(${translateX})`,
        opacity,
        transition: phase === "enter" ? "none" : "transform 0.5s ease, opacity 0.5s ease",
      }}>
        <span style={{
          fontSize: displayText.length > 100 ? 9 : 11, color: "#94A3B8", fontStyle: "italic",
          lineHeight: 1.4, display: "block",
        }}>
          "{displayText}"
        </span>
        <span style={{
          fontSize: 9, color: "#6366F1", fontWeight: 700, marginTop: 2,
          display: "block",
        }}>
          — {quote.author}
        </span>
      </div>
    </div>
  );
};

export default QuoteTicker;
