import { useCallback, useEffect, useRef } from "react";
import { PORTRAIT_B64 } from "../data/portraitData";

type Particle = {
  char: string; x: number; y: number; spawnX: number; spawnY: number;
  baseX: number; baseY: number; vx: number; vy: number; density: number; color: string;
};

const N = 187; // cells per side (must match scripts/portrait-gen.ts)
const STEP = 3; // px per cell on the canvas
const SIZE = N * STEP;
const GLYPH = "6px monospace";
const REPEL_DESKTOP = 70;
const REPEL_MOBILE = 75;
const CHARS = ".:-=+*#%@|\\/";
const COLORS = ["#ebdbb2", "#d4be98", "#8a7c68"];

// Glyph sprites: drawImage of a tiny pre-rendered canvas is far cheaper than fillText for thousands of glyphs/frame.
const sprites = new Map<string, HTMLCanvasElement>();
function sprite(char: string, color: string): HTMLCanvasElement {
  const key = char + color;
  let c = sprites.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = c.height = 9;
    const g = c.getContext("2d")!;
    g.font = GLYPH; g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = color;
    g.fillText(char, 4.5, 4.5);
    sprites.set(key, c);
  }
  return c;
}

// The portrait is pre-computed at build time (see scripts/portrait-gen.ts): no image download, decode or edge detection on page load.
function buildParticles(): Particle[] {
  const bin = atob(PORTRAIT_B64);
  const cx = SIZE / 2, cy = SIZE / 2;
  const out: Particle[] = [];
  for (let i = 0; i < bin.length; i += 3) {
    const x = bin.charCodeAt(i), y = bin.charCodeAt(i + 1), v = bin.charCodeAt(i + 2);
    const baseX = x * STEP + STEP / 2, baseY = y * STEP + STEP / 2;
    const ang = Math.atan2(baseY - cy, baseX - cx);
    const dist = Math.hypot(baseX - cx, baseY - cy) + Math.random() * 400 + 170;
    const a2 = ang + Math.random() * 2;
    const sx = cx + Math.cos(a2) * dist, sy = cy + Math.sin(a2) * dist;
    out.push({ char: CHARS[v >> 2], x: sx, y: sy, spawnX: sx, spawnY: sy, baseX, baseY, vx: 0, vy: 0, density: Math.random() * 15 + 5, color: COLORS[v & 3] });
  }
  return out;
}

export default function AsciiPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const mouse = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    let raf = 0;
    particles.current = buildParticles();
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const loop = () => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      const R = window.innerWidth > 768 ? REPEL_DESKTOP : REPEL_MOBILE;
      const R2 = R * R;
      const { x: mx, y: my } = mouse.current;
      for (const p of particles.current) {
        const dx = mx - p.x, dy = my - p.y, d2 = dx * dx + dy * dy;
        let displaced: boolean;
        if (d2 < R2 && d2 > 0) {
          // repel from cursor with a slight swirl
          const d = Math.sqrt(d2), ux = dx / d, uy = dy / d, f = (R - d) / R;
          const px = uy, py = -ux;
          p.x -= (ux + px * 1.5) * f * p.density;
          p.y -= (uy + py * 1.5) * f * p.density;
        } else {
          const ex = p.x - p.baseX, ey = p.y - p.baseY;
          if (ex * ex + ey * ey > 16) {
            // fly home: farther/lighter particles arrive at different speeds
            const k = Math.max(3.5, p.density * 0.65);
            p.x -= ex / k; p.y -= ey / k; p.vx = p.vy = 0;
          } else {
            // settled: gentle shimmer
            const tx = p.baseX + (Math.random() - 0.5) * 2.4;
            const ty = p.baseY + (Math.random() - 0.5) * 2.4;
            p.vx = (p.vx + (tx - p.x) * 0.16) * 0.78;
            p.vy = (p.vy + (ty - p.y) * 0.16) * 0.78;
            if (Math.random() < 0.02) { p.vx += (Math.random() - 0.5) * 1.8; p.vy += (Math.random() - 0.5) * 1.8; }
            p.x += p.vx; p.y += p.vy;
          }
        }
        displaced = (p.x - p.baseX) ** 2 + (p.y - p.baseY) ** 2 > 16;
        ctx.drawImage(sprite(p.char, displaced ? "#ffffff" : p.color), Math.round(p.x - 4.5), Math.round(p.y - 4.5));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const setPointer = useCallback((cx: number, cy: number) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    mouse.current = { x: (cx - r.left) * (SIZE / r.width), y: (cy - r.top) * (SIZE / r.height) };
  }, []);
  const clear = useCallback(() => { mouse.current = { x: -9999, y: -9999 }; }, []);
  // click: scatter everything back to its spawn point and replay the assemble animation
  const replay = useCallback(() => {
    clear();
    particles.current.forEach((p) => { p.x = p.spawnX; p.y = p.spawnY; p.vx = p.vy = 0; });
  }, [clear]);

  return (
    <div className="flex w-full justify-center">
      <canvas
        ref={canvasRef} width={SIZE} height={SIZE}
        onClick={replay}
        onMouseMove={(e) => setPointer(e.clientX, e.clientY)}
        onMouseLeave={clear}
        onTouchMove={(e) => { const t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); }}
        onTouchEnd={clear} onTouchCancel={clear}
        className="h-auto w-full max-w-xs cursor-pointer touch-none md:max-w-sm"
      />
    </div>
  );
}
