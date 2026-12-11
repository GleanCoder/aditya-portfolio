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
  const [open, setOpen] = useState<number[]>([]);
  const rows = site.contributions
    .map((c) => ({ c, items: (tab === "merged" ? c.items : c[tab]) ?? [] }))
    .filter((r) => r.items.length > 0);
  const toggle = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-xs text-muted"><span className="text-accent">$</span> cat contributions.md</p>
        <div className="flex items-center gap-3 sm:gap-2">
          {tabs.map((t, i) => (
            <span key={t} className="flex items-center gap-3 sm:gap-2">
              <button onClick={() => { setTab(t); setOpen([]); }} className={`cursor-pointer text-[11px] transition-colors duration-150 ${tab === t ? "text-accent" : "text-muted hover:text-fg"}`}>{t}</button>
              {i < tabs.length - 1 && <span className="text-xs text-line">/</span>}
            </span>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="py-4 text-sm text-muted">nothing here yet.</p>
      ) : (
        <ul>
          {rows.map(({ c, items }, i) => {
            const isOpen = open.includes(i);
            return (
              <li key={c.repo}>
                <button onClick={() => toggle(i)} className="flex w-full items-center gap-3 py-3 text-left text-sm text-fg transition-colors hover:text-accent">
                  <Chevron open={isOpen} />
                  <RepoIcon />
                  <span className="flex-1">{c.repo}</span>
                  <span className="text-[10px] text-muted">{items.filter((it) => !it.startsWith("and more")).length}</span>
                </button>
                {isOpen && (
                  <ul className="relative mb-2 ml-3 pb-2">
                    {items.map((it, j) => (
                      <li key={it} className="relative flex gap-4 pb-4 last:pb-0">
                        {j < items.length - 1 && <span className="absolute -bottom-[9px] left-[4px] top-3 w-px bg-line" />}
                        <span className="relative z-10 mt-[5px] h-[9px] w-[9px] shrink-0 rounded-full border-2 border-bg bg-accent" />
                        <span className="min-w-0 flex-1 text-sm leading-relaxed text-fg">{it}</span>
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
