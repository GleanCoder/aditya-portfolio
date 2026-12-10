import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { projects, type Project } from "../data/projects";

const filters = ["all", ...Array.from(new Set(projects.map((p) => p.category)))] as string[];
const STEP_COOLDOWN = 550; // ms — one card per gesture, so it can never run away
const pad = (n: number) => String(n).padStart(2, "0");

function Bar({ label, v, c }: { label: string; v: number; c: string }) {
  return (
    <div className="flex items-center gap-2 text-[10px] text-muted">
      <span className="w-16">{label}</span>
      <span className="h-1.5 flex-1 rounded bg-white/10"><span className="block h-full rounded" style={{ width: `${v}%`, background: c }} /></span>
      <span className="w-5 text-right text-fg">{v}</span>
    </div>
  );
}

function Mock({ p }: { p: Project }) {
  const c = p.accent;
  if (p.art === "interview")
    return (
      <div className="space-y-1.5 p-3">
        <div className="text-[9px] tracking-widest text-muted">QUESTION 3 OF 8 · BEHAVIOURAL</div>
        <div className="text-xs text-fg">Tell me about a time you used data to change a decision.</div>
        <Bar label="relevance" v={84} c={c} /><Bar label="clarity" v={78} c={c} />
        <Bar label="confidence" v={65} c={c} /><Bar label="structure" v={59} c={c} />
      </div>
    );
  if (p.art === "cv")
    return (
      <div className="space-y-2 p-4 text-[11px]">
        <div className="text-muted line-through">Worked on backend APIs and improved performance.</div>
        <div className="text-fg">Built 12 REST APIs serving 40k daily requests; cut p95 latency 35%.</div>
        <div className="flex items-center gap-2 pt-2 text-[10px] text-muted">ats score <span className="h-1.5 flex-1 rounded bg-white/10"><span className="block h-full w-[86%] rounded" style={{ background: c }} /></span><span className="text-fg">86%</span></div>
        <div className="flex items-center gap-2 text-[10px] text-muted">jd match <span className="h-1.5 flex-1 rounded bg-white/10"><span className="block h-full w-[78%] rounded" style={{ background: c }} /></span><span className="text-fg">78%</span><span className="border border-white/15 px-1" style={{ color: c }}>v3</span></div>
      </div>
    );
  if (p.art === "roast")
    return (
      <div className="flex items-center gap-5 p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 text-sm text-fg" style={{ borderColor: c }}>62<span className="text-[9px] text-muted">/100</span></div>
        <div className="space-y-1 text-[11px]"><div style={{ color: c }}>✕ 3 weak bullets</div><div style={{ color: c }}>✕ 5 missing keywords</div><div className="text-green">✓ ATS readable</div></div>
      </div>
    );
  return (
    <div className="space-y-1.5 p-4 text-[11px]">
      {[["Priya S.", 92], ["Rahul M.", 87], ["Anna K.", 81]].map(([n, v]) => (
        <div key={n} className="flex items-center justify-between border border-white/10 px-2 py-1.5 text-fg"><span>{n}</span><span style={{ color: c }}>{v}% match</span></div>
      ))}
    </div>
  );
}

function Art({ p }: { p: Project }) {
  if (p.image) return <img src={p.image} alt={p.name} draggable={false} className="h-full w-full bg-bg object-contain" />;
  return (
    <div className="flex h-full w-full flex-col" style={{ background: `linear-gradient(135deg, ${p.accent}26, #0d0e0f 70%)` }}>
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-white/20" />)}
        <span className="ml-2 truncate text-[10px] text-muted">skillioz.com · {p.name.toLowerCase()}</span>
      </div>
      <div className="flex flex-1 items-center justify-center"><div className="w-full"><Mock p={p} /></div></div>
    </div>
  );
}

const GhIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
    <path d="M3 3.5A1.5 1.5 0 0 1 4.5 2H13v10H4.5A1.5 1.5 0 0 0 3 13.5v-10ZM3 13.5A1.5 1.5 0 0 0 4.5 15H13v-3" />
  </svg>
);
const ExtIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
    <path d="M9 2h5v5M14 2 7.5 8.5M12 9.5V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3.5" />
  </svg>
);

export default function Projects() {
  const [filter, setFilter] = useState<string>("all");
  const [index, setIndex] = useState(0);
  const [grid, setGrid] = useState(false);
  const list = useMemo(() => (filter === "all" ? projects : projects.filter((p) => p.category === filter)), [filter]);
  const lastStep = useRef(0);
  const lastWheel = useRef(0);
  const acc = useRef(0);
  const drag = useRef<{ x: number } | null>(null);
  const cur = list[Math.min(index, list.length - 1)];

  const indexRef = useRef(0);
  indexRef.current = index;

  // Cooldown + target are decided synchronously, so a burst of input can only ever move one card.
  const go = useCallback((dir: number) => {
    const now = performance.now();
    if (now - lastStep.current < STEP_COOLDOWN) return;
    const n = Math.max(0, Math.min(list.length - 1, indexRef.current + dir));
    if (n === indexRef.current) return;
    lastStep.current = now;
    indexRef.current = n;
    setIndex(n);
  }, [list.length]);

  useEffect(() => setIndex(0), [filter]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (grid) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, grid]);

  // Horizontal trackpad swipes must never reach the browser (its swipe-back / forward), so this is a
  // native, non-passive listener on the window: React's onWheel is passive and can't preventDefault.
  useEffect(() => {
    if (grid) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical scroll stays page scroll
      e.preventDefault();
      const now = performance.now();
      const quiet = now - lastWheel.current > 160; // trackpad inertia keeps firing: wait for a quiet gap
      lastWheel.current = now;
      if (quiet) acc.current = 0;
      acc.current += e.deltaX;
      if (Math.abs(acc.current) > 40 && (quiet || now - lastStep.current > 900)) {
        go(acc.current > 0 ? 1 : -1);
        acc.current = 0;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [go, grid]);

  const onPointerDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); // one step per drag, however far
  };

  return (
    <section className="py-8">
      <div className="flex items-center justify-between text-xs">
        <div className="flex gap-2">
          {filters.map((f, i) => (
            <span key={f} className="flex gap-2">
              <button onClick={() => setFilter(f)} className={filter === f ? "text-accent" : "text-fg/70 hover:text-fg"}>{f}</button>
              {i < filters.length - 1 && <span className="text-fg/30">/</span>}
            </span>
          ))}
        </div>
        <button onClick={() => setGrid((g) => !g)} aria-label={grid ? "show carousel" : "show grid"} className="text-fg/70 transition-colors hover:text-fg">
          {grid ? (
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="5" y="3" width="6" height="10" /><path d="M1.5 5v6M14.5 5v6" /></svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="5" height="5" /><rect x="8.5" y=".5" width="5" height="5" /><rect x=".5" y="8.5" width="5" height="5" /><rect x="8.5" y="8.5" width="5" height="5" /></svg>
          )}
        </button>
      </div>

      {list.length === 0 ? (
        <p className="py-20 text-center text-sm text-fg/70">nothing here yet.</p>
      ) : grid ? (
        <div className="mt-10 animate-[fade_400ms_ease]">
          <div className="mb-5 flex items-center gap-4">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent">featured</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {list.map((p, i) => (
              <button key={p.name} onClick={() => { setGrid(false); setIndex(i); indexRef.current = i; }} className="group flex flex-col border border-line bg-[#101112] text-left transition-colors hover:border-accent/50">
                <div className="aspect-[16/10] w-full overflow-hidden p-3"><div className="h-full w-full overflow-hidden"><Art p={p} /></div></div>
                <div className="flex flex-1 flex-col gap-2 px-5 pb-5 pt-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-base font-bold text-[#e6d3ad]">{p.name}</span>
                    {p.link && <span className="border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[11px] text-accent">live</span>}
                  </div>
                  <p className="text-sm text-fg/80">{p.blurb}</p>
                  <p className="mt-auto pt-2 text-sm text-green">{p.tags.slice(0, 4).join(" · ")}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="relative mt-6">
            <span className="absolute right-[2%] top-7 z-20 text-xs tracking-widest text-fg/70">{pad(index + 1)} / {pad(list.length)}</span>
            <div
              className="relative mx-auto h-[330px] w-full max-w-[1100px] cursor-grab select-none overflow-hidden active:cursor-grabbing"
              style={{
                perspective: 1100,
                touchAction: "pan-y",
                WebkitMaskImage: "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
                maskImage: "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
              }}
              onPointerDown={onPointerDown} onPointerUp={onPointerUp}
              onPointerLeave={() => (drag.current = null)}
            >
              {list.map((p, i) => {
                const d = i - index, a = Math.abs(d);
                if (a > 2) return null;
                const sign = Math.sign(d);
                return (
                  <div
                    key={p.name}
                    onClick={() => d !== 0 && go(d)}
                    className="absolute left-1/2 top-[44%] aspect-video w-[min(520px,78%)] overflow-hidden border border-line bg-bg shadow-2xl"
                    style={{
                      transform: `translate(-50%,-50%) translateX(${d * 72}%) translateY(${a * 40}px) translateZ(${-a * 230}px) rotateY(${-sign * (a === 0 ? 0 : 46 + (a - 1) * 6)}deg) rotateZ(${sign * a * 6}deg)`,
                      opacity: a === 0 ? 1 : 1 - a * 0.28,
                      filter: a === 0 ? "none" : `blur(${a * 1.6}px) brightness(${1 - a * 0.28})`,
                      zIndex: 10 - a,
                      transition: "transform 700ms cubic-bezier(.22,.8,.3,1), opacity 700ms, filter 700ms",
                      pointerEvents: a === 0 ? "none" : "auto",
                    }}
                  >
                    <Art p={p} />
                    {a > 0 && <span className="absolute bottom-2 left-3 text-[10px] text-fg/80">{p.name.toLowerCase()}</span>}
                  </div>
                );
              })}
            </div>
          </div>

          <div key={cur.name} className="animate-[fade_450ms_ease] text-center">
            <h2 className="flex items-center justify-center gap-3 text-3xl font-bold text-[#e6d3ad]">
              {cur.name}
              <span className="flex items-center gap-2 text-fg/70">
                {cur.github && <a href={cur.github} target="_blank" rel="noreferrer" aria-label="source" className="transition-colors hover:text-accent"><GhIcon /></a>}
                {cur.link && <a href={cur.link} target="_blank" rel="noreferrer" aria-label="open" className="transition-colors hover:text-accent"><ExtIcon /></a>}
              </span>
            </h2>
            <p className="mt-3 text-sm tracking-wide text-fg/80">{cur.blurb}</p>
            <p className="mt-3 text-xs tracking-widest text-fg/70">{cur.tags.join(" · ")}</p>
            <ul className="mx-auto mt-8 max-w-xl space-y-3.5 border border-line bg-[#101112] px-5 py-4 text-left text-xs text-fg/90">
              {cur.points.map((pt) => (
                <li key={pt} className="flex gap-3"><span className="mt-px text-[10px] text-fg/60">▸</span><span>{pt}</span></li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
