import { useEffect, useMemo, useState } from "react";
import { site } from "../data/site";

type Day = { date: string; count: number; level: number };

// level 0 (empty) → 4 (busiest)
const LEVELS = ["#1b1e1f", "#2d4a3e", "#4a7c59", "#84b26b", "#b5bd68"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

  useEffect(() => {
    let alive = true, cached = false;
    const key = `gh-contrib:${user}`;
    // show last visit's data instantly, then refresh in the background
    try {
      const hit = JSON.parse(localStorage.getItem(key) || "null");
      if (hit?.days) { cached = true; setDays(hit.days); setTotal(hit.total); }
    } catch {}
    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (!alive) return;
        setDays(d.contributions); setTotal(d.total.lastYear);
        try { localStorage.setItem(key, JSON.stringify({ days: d.contributions, total: d.total.lastYear })); } catch {}
      })
      .catch(() => { if (alive && !cached) setFailed(true); });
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

  if (failed) return null;

  const n = weeks.length;
  // cells scale with the box (like heyamit): width 765px max, gap = 4/765 of it
  const gap = "0.523cqw";
  return (
    <div className="flex w-full justify-center rounded-sm border border-line p-4 text-fg">
      <div className="w-full max-w-[765px] [container-type:inline-size]">
        <div className="relative mb-4 h-4 text-[8px] leading-4 md:text-xs">
          {labels.map((l) => (
            <span
              key={l.col}
              className={`absolute top-0 ${loading ? "scan-label" : ""}`}
              style={{ left: `${(l.col / n) * 100}%`, animationDelay: loading ? `${l.col * 42}ms` : undefined }}
            >{l.text}</span>
          ))}
        </div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, gap }}>
          {weeks.map((w, i) => (
            <div key={i} className="grid" style={{ gridTemplateRows: "repeat(7, auto)", gap }}>
              {w.map((d, j) => d ? (
                loading ? (
                  <span key={j} className="scan-cell block aspect-square rounded-[2px]" style={{ animationDelay: `${i * 42 + j * 14}ms` }} />
                ) : (
                  <span
                    key={j}
                    onMouseEnter={() => setTip(`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`)}
                    onMouseLeave={() => setTip("")}
                    className="block aspect-square animate-[fade_600ms_ease] rounded-[2px]"
                    style={{ background: LEVELS[d.level] }}
                  />
                )
              ) : <span key={j} className="block aspect-square" />)}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[8px] md:text-xs">
          <span>{loading ? <span className="animate-pulse">loading contributions…</span> : `${total} contributions in the last year`}</span>
          <span className="flex items-center gap-[3px]">
            <span className="mr-2 hidden text-muted sm:inline">{tip}</span>
            <span className="mr-1">Less</span>
            {LEVELS.map((c) => <i key={c} className="block h-[6px] w-[6px] rounded-[2px] md:h-[13px] md:w-[13px]" style={{ background: c }} />)}
            <span className="ml-1">More</span>
          </span>
        </div>
      </div>
    </div>
  );
}
