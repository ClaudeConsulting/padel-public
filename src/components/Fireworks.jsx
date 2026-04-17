const Fireworks = ({ active }) => {
  if (!active) return null;
  const rockets = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: 10 + Math.random() * 80,
    color: ["#FF6B35","#E63946","#F4A261","#7B2D8E","#2EC4B6","#E9C46A","#EC4899","#60A5FA"][i % 8],
    delay: Math.random() * 0.8,
    sparks: Array.from({ length: 10 }, (_, j) => ({
      angle: (j / 10) * 360,
      len: 20 + Math.random() * 30,
    })),
  }));
  return (
    <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:9999, overflow:"hidden" }}>
      {rockets.map(r => (
        <div key={r.id} style={{
          position:"absolute", left:`${r.x}%`, top:"100%",
          animation:`rocketLaunch 1.2s ${r.delay}s ease-out forwards`,
        }}>
          {r.sparks.map((s, j) => (
            <div key={j} style={{
              position:"absolute", left:0, top:0,
              width:3, height:3, borderRadius:"50%",
              background: r.color,
              boxShadow: `0 0 4px ${r.color}`,
              animation:`spark 0.8s ${r.delay + 0.9}s ease-out forwards`,
              transform:`rotate(${s.angle}deg) translateX(0)`,
              transformOrigin:"0 0",
              "--spark-len": `${s.len}px`,
            }} />
          ))}
          <div style={{ width:6, height:6, borderRadius:"50%", background:r.color, boxShadow:`0 0 12px ${r.color}` }} />
        </div>
      ))}
    </div>
  );
};

export default Fireworks;
