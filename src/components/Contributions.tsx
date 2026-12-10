import { useState } from "react";
import { site } from "../data/site";

const tabs = ["merged", "open", "closed"] as const;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" className={`shrink-0 transition-transform duration-200 ${open ? "rotate-90" : ""}`} aria-hidden>
      <path d="M4 2l4 4-4 4" />
    </svg>
  );
}

function RepoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" className="shrink-0" aria-hidden>
      <path d="M3 3.5A1.5 1.5 0 0 1 4.5 2H13v10H4.5A1.5 1.5 0 0 0 3 13.5v-10ZM3 13.5A1.5 1.5 0 0 0 4.5 15H13v-3" />
    </svg>
  );
}

export default function Contributions() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("merged");
  const [open, setOpen] = useState<number[]>([0]);
  const toggle = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-xs">
        <p className="text-fg/80"><span className="text-accent">$</span> cat contributions.md</p>
        <div className="flex gap-2">
          {tabs.map((t, i) => (
            <span key={t} className="flex gap-2">
              <button onClick={() => setTab(t)} className={tab === t ? "text-accent" : "text-fg/60 hover:text-fg"}>{t}</button>
              {i < tabs.length - 1 && <span className="text-fg/30">/</span>}
            </span>
          ))}
        </div>
      </div>

      {tab !== "merged" ? (
        <p className="py-4 text-sm text-fg/70">nothing here yet.</p>
      ) : (
        <ul>
          {site.contributions.map((c, i) => {
            const isOpen = open.includes(i);
            return (
              <li key={c.repo}>
                <button onClick={() => toggle(i)} className="flex w-full items-center gap-3 py-3 text-left text-sm text-fg transition-colors hover:text-accent">
                  <Chevron open={isOpen} />
                  <RepoIcon />
                  <span className="flex-1">{c.repo}</span>
                  <span className="text-xs text-fg/60">{c.meta}</span>
                </button>
                {isOpen && (
                  <ul className="relative mb-4 ml-[5px] space-y-3.5 pl-10">
                    <span className="absolute bottom-2 left-[10px] top-2 w-px bg-purple/40" aria-hidden />
                    {c.items.map((it) => (
                      <li key={it} className="relative text-sm leading-relaxed text-fg">
                        <span className="absolute -left-[34px] top-[9px] h-2 w-2 rounded-full bg-purple" aria-hidden />
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
