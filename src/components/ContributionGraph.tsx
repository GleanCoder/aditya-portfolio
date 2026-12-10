import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "../data/site";

type Day = { date: string; count: number; level: number };

// level 0 (empty) → 4 (busiest)
const LEVELS = ["#1b1e1f", "#2d4a3e", "#4a7c59", "#84b26b", "#b5bd68"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CELL = 12;
const GAP = 4;
const PITCH = CELL + GAP;
const SWEEP = 42; // ms between neighbouring columns as the loading wave moves left to right

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// the last 365 days, all empty: the loading state uses it so nothing shifts when real data arrives
function placeholderDays(): Day[] {
  const out: Day[] = [];
  const d = new Date();
  d.setDate(d.getDate() - 364);
  for (let i = 0; i < 365; i++) { out.push({ date: iso(d), count: 0, level: 0 }); d.setDate(d.getDate() + 1); }
  return out;
}

function toWeeks(days: Day[]): (Day | null)[][] {
  const weeks: (Day | null)[][] = [];
  let week: (Day | null)[] = [];
  const first = new Date(days[0].date + "T00:00:00").getDay(); // pad so rows are Sun..Sat
  for (let i = 0; i < first; i++) week.push(null);
  for (const d of days) {
    week.push(d);
    if (week.length === 7) { weeks.push(week); week = []; }
  }
  if (week.length) { while (week.length < 7) week.push(null); weeks.push(week); }
  return weeks;
}

export default function ContributionGraph({ user = site.githubUser }: { user?: string }) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);
  const [tip, setTip] = useState<string>("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => { if (alive) { setDays(d.contributions); setTotal(d.total.lastYear); } })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [user]);

  const loading = !days;
  const weeks = useMemo(() => toWeeks(days ?? placeholderDays()), [days]);
  // a month label sits above the first column whose first real day starts that month
  const labels = useMemo(() => {
    const out: { col: number; text: string }[] = [];
    let last = -1;
    weeks.forEach((w, i) => {
      const d = w.find(Boolean);
      if (!d) return;
      const m = new Date(d.date + "T00:00:00").getMonth();
      if (m !== last) { if (last !== -1 || new Date(d.date + "T00:00:00").getDate() <= 7) out.push({ col: i, text: MONTHS[m] }); last = m; }
    });
    return out.filter((l, i, a) => i === a.length - 1 ? weeks.length - l.col >= 3 : a[i + 1].col - l.col >= 3);
  }, [weeks]);

  // start scrolled to the latest week on narrow screens
  useEffect(() => { if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth; }, [weeks]);

  if (failed) return null;

  const width = weeks.length * PITCH - GAP;
  return (
    <div className="border border-line px-5 py-6 text-fg sm:px-8">
      <div ref={scroller} className="overflow-x-auto pb-1">
        <div style={{ width: Math.max(width, 0) || undefined, minWidth: 600 }}>
          <div className="relative h-6 text-sm">
            {labels.map((l) => (
              <span
                key={l.col}
                className={`absolute top-0 ${loading ? "scan-label" : ""}`}
                style={{ left: l.col * PITCH, animationDelay: loading ? `${l.col * SWEEP}ms` : undefined }}
              >{l.text}</span>
            ))}
          </div>
          <div className="flex" style={{ gap: GAP }}>
            {weeks.map((w, i) => (
              <div key={i} className="flex flex-col" style={{ gap: GAP }}>
                {w.map((d, j) => d ? (
                  loading ? (
                    <span
                      key={j}
                      className="scan-cell block rounded-[3px]"
                      style={{ width: CELL, height: CELL, animationDelay: `${i * SWEEP + j * 14}ms` }}
                    />
                  ) : (
                    <span
                      key={j}
                      onMouseEnter={() => setTip(`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`)}
                      onMouseLeave={() => setTip("")}
                      className="block animate-[fade_600ms_ease] rounded-[3px]"
                      style={{ width: CELL, height: CELL, background: LEVELS[d.level] }}
                    />
                  )
                ) : <span key={j} style={{ width: CELL, height: CELL }} />)}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span>{loading ? <span className="animate-pulse">loading contributions…</span> : `${total} contributions in the last year`}</span>
        <span className="flex items-center gap-1.5">
          <span className="mr-1 hidden text-xs text-muted sm:inline">{tip}</span>
          Less
          {LEVELS.map((c) => <i key={c} className="block rounded-[3px]" style={{ width: CELL, height: CELL, background: c }} />)}
          More
        </span>
      </div>
    </div>
  );
}
