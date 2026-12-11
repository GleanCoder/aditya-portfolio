import { useEffect, useState } from "react";

export default function Footer() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).toLowerCase() + " IST");
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return (
    <footer className="mx-auto mt-auto w-full max-w-4xl border-t border-line/30 px-6 pb-4 pt-3">
      <div className="flex items-center justify-between text-xs text-[#8a8178]">
        <span className="font-mono">{time}</span>
        <a href="#top" className="inline-flex items-center gap-1 text-muted transition-colors duration-150 hover:text-accent">
          top
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12 7-7 7 7M12 19V5" /></svg>
        </a>
      </div>
    </footer>
  );
}
