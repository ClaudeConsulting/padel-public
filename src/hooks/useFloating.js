import { useState, useRef, useEffect, useCallback } from "react";

export function useFloating(count, bounds, calRect, members) {
  const pos = useRef([]);
  const vel = useRef([]);
  const [render, setRender] = useState([]);
  // collisionEvents: { memberIndex: { time, partnerName } }
  const [collisionEvents, setCollisionEvents] = useState({});
  const raf = useRef();

  useEffect(() => {
    if (!bounds.w || !bounds.h) return;

    const mobile = typeof window !== 'undefined' && window.innerWidth < 600;
    const RADIUS = mobile ? 20 : 26;
    const ICON_SIZE = RADIUS * 2;
    const ORBIT_MARGIN = 12;

    const cL = calRect ? calRect.left - ORBIT_MARGIN : bounds.w * 0.15;
    const cR = calRect ? calRect.right + ORBIT_MARGIN : bounds.w * 0.85;
    const cT = calRect ? calRect.top - ORBIT_MARGIN : bounds.h * 0.2;
    const cB = calRect ? calRect.bottom + ORBIT_MARGIN : bounds.h * 0.9;

    const calCX = (cL + cR) / 2;
    const calCY = (cT + cB) / 2;
    const orbitW = (cR - cL) / 2 + ORBIT_MARGIN + ICON_SIZE;
    const orbitH = (cB - cT) / 2 + ORBIT_MARGIN + ICON_SIZE;
    const maxOrbitW = orbitW + 60;
    const maxOrbitH = orbitH + 60;

    // Speed multipliers per trait
    const getSpeedMult = (member) => {
      if (!member) return 1;
      switch (member.trait) {
        case "fast": return 1.6;
        case "slow": return 0.4;
        default: return 1;
      }
    };

    const getEffectiveSpeed = (member) => {
      if (!member) return 1;
      if (member.trait === "angry") return 1;
      return getSpeedMult(member);
    };

    if (pos.current.length !== count) {
      const p = []; const v = [];
      for (let i = 0; i < count; i++) {
        const member = members?.[i];
        const speedMult = getEffectiveSpeed(member);
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
        const rx = orbitW + Math.random() * 40;
        const ry = orbitH + Math.random() * 40;
        const x = calCX + Math.cos(angle) * rx;
        const y = calCY + Math.sin(angle) * ry;
        p.push({ x: Math.max(RADIUS, Math.min(bounds.w - RADIUS, x)), y: Math.max(RADIUS, Math.min(bounds.h - RADIUS, y)) });
        const a = angle + Math.PI / 2 + (Math.random() - 0.5) * 0.4;
        const s = (0.3 + Math.random() * 0.25) * speedMult;
        v.push({ vx: Math.cos(a) * s, vy: Math.sin(a) * s });
      }
      pos.current = p; vel.current = v; setRender([...p]);
    }

    let frame = 0;

    function tick() {
      frame++;
      const p = pos.current; const v = vel.current;

      for (let i = 0; i < count; i++) {
        const member = members?.[i];
        const speedMult = getEffectiveSpeed(member);
        let { x, y } = p[i];
        let { vx, vy } = v[i];

        if (member?.trait === "undecided") {
          vx += (Math.random() - 0.5) * 0.15;
          vy += (Math.random() - 0.5) * 0.15;
        }

        x += vx; y += vy;

        if (x < RADIUS) { vx = Math.abs(vx) * 0.8; x = RADIUS; }
        if (x > bounds.w - RADIUS) { vx = -Math.abs(vx) * 0.8; x = bounds.w - RADIUS; }
        if (y < RADIUS) { vy = Math.abs(vy) * 0.8; y = RADIUS; }
        if (y > bounds.h - RADIUS) { vy = -Math.abs(vy) * 0.8; y = bounds.h - RADIUS; }

        const inX = x > cL && x < cR;
        const inY = y > cT && y < cB;
        if (inX && inY) {
          const dL = x - cL, dR = cR - x, dT = y - cT, dB = cB - y;
          const m = Math.min(dL, dR, dT, dB);
          if (m === dL) { x = cL - 1; vx = -Math.abs(vx) * 0.9; }
          else if (m === dR) { x = cR + 1; vx = Math.abs(vx) * 0.9; }
          else if (m === dT) { y = cT - 1; vy = -Math.abs(vy) * 0.9; }
          else { y = cB + 1; vy = Math.abs(vy) * 0.9; }
        }

        const dx = x - calCX;
        const dy = y - calCY;
        const normX = dx / maxOrbitW;
        const normY = dy / maxOrbitH;
        const dist = Math.sqrt(normX * normX + normY * normY);
        if (dist > 1) {
          const pull = (dist - 1) * 0.012;
          vx -= (dx / (Math.abs(dx) + 1)) * pull;
          vy -= (dy / (Math.abs(dy) + 1)) * pull;
        }

        if (frame % 5 === 0) {
          const angToCenter = Math.atan2(dy, dx);
          const tangent = angToCenter + Math.PI / 2;
          vx += Math.cos(tangent) * 0.008;
          vy += Math.sin(tangent) * 0.008;
        }

        if (Math.random() < 0.005) {
          vx += (Math.random() - 0.5) * 0.08;
          vy += (Math.random() - 0.5) * 0.08;
        }

        // Speed limits adjusted per trait
        const maxSpeed = 0.6 * speedMult;
        const minSpeed = 0.1 * speedMult;
        const sp = Math.sqrt(vx * vx + vy * vy);
        if (sp > maxSpeed) { vx *= 0.95; vy *= 0.95; }
        if (sp < minSpeed) { vx *= 1.15; vy *= 1.15; }

        p[i] = { x, y }; v[i] = { vx, vy };
      }

      // Collision detection
      let hasNewCollision = false;
      const newEvents = {};
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = p[j].x - p[i].x;
          const dy = p[j].y - p[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = ICON_SIZE + 4;
          if (dist < minDist && dist > 0) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) / 2;

            p[i].x -= nx * overlap;
            p[i].y -= ny * overlap;
            p[j].x += nx * overlap;
            p[j].y += ny * overlap;

            const dvx = v[i].vx - v[j].vx;
            const dvy = v[i].vy - v[j].vy;
            const dot = dvx * nx + dvy * ny;

            if (dot > 0) {
              v[i].vx -= dot * nx * 0.8;
              v[i].vy -= dot * ny * 0.8;
              v[j].vx += dot * nx * 0.8;
              v[j].vy += dot * ny * 0.8;
            }

            // Track collision events with partner info
            const mi = members?.[i];
            const mj = members?.[j];
            if (mi?.trait === "angry") {
              newEvents[i] = { time: Date.now(), partnerName: mj?.name };
              hasNewCollision = true;
            }
            if (mj?.trait === "angry") {
              newEvents[j] = { time: Date.now(), partnerName: mi?.name };
              hasNewCollision = true;
            }
          }
        }
      }

      if (frame % 2 === 0) setRender(p.map(pp => ({ ...pp })));
      if (hasNewCollision) setCollisionEvents(prev => ({ ...prev, ...newEvents }));
      raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [count, bounds.w, bounds.h, calRect?.left, calRect?.top, calRect?.right, calRect?.bottom, members]);
  return { positions: render, collisionEvents };
}
