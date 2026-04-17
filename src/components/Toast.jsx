import { useEffect } from "react";

const Toast = ({ msg, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2000); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position:"fixed", bottom:32, left:"50%", transform:"translateX(-50%)",
      background:"rgba(16,185,129,0.95)", color:"#fff",
      padding:"10px 20px", borderRadius:12, fontSize:13, fontWeight:600,
      zIndex:99999, boxShadow:"0 8px 24px rgba(0,0,0,0.3)",
      animation:"slideUpToast 0.3s ease-out",
      whiteSpace:"nowrap",
    }}>{"\u2705"} {msg}</div>
  );
};

export default Toast;
