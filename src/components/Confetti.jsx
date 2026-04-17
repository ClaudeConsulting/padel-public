const Confetti = ({ active }) => {
  if (!active) return null;
  return (
    <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:9998 }}>
      {Array.from({length:30},(_,i)=>(
        <div key={i} style={{
          position:"absolute", left:`${Math.random()*100}%`, top:"-10px",
          width:5+Math.random()*6, height:5+Math.random()*6,
          backgroundColor:["#FF6B35","#E63946","#2EC4B6","#F4A261","#7B2D8E","#E9C46A"][i%6],
          borderRadius:i%3===0?"50%":"2px",
          animation:`confettiFall 2s ${Math.random()*0.6}s ease-out forwards`,
        }}/>
      ))}
    </div>
  );
};

export default Confetti;
