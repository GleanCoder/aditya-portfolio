import { useEffect, useState } from "react";

export default function Footer() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return (
    <footer className="mx-auto mt-24 flex w-full max-w-5xl items-center justify-between px-6 pb-8 text-xs text-muted">
      <span>{time}</span>
      <a href="#top" className="hover:text-fg">top ↑</a>
    </footer>
  );
}
