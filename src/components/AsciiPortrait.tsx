import { useCallback, useEffect, useRef } from "react";

type Particle = {
  char: string; x: number; y: number; spawnX: number; spawnY: number;
  baseX: number; baseY: number; vx: number; vy: number; density: number; color: string;
};

const N = 187; // cells per side
const STEP = 3; // px per cell on the canvas
const SIZE = N * STEP;
const GLYPH = "6px monospace";
const RAMP = ".:-=+*#%@";
const REPEL_DESKTOP = 70;
const REPEL_MOBILE = 75;
// Crop of the photo (source px): head, shoulders and chest.
const CROP = { x: 30, y: 110, size: 1130 };
// Outline of the person in source px — keeps the dark backdrop, plant and shelf out of the portrait.
const SILHOUETTE: [number, number][] = [
  [380, 330], [430, 240], [520, 190], [620, 172], [740, 182], [850, 250], [920, 350], [942, 450],
  [905, 505], [890, 580], [850, 650], [800, 730], [800, 765], [900, 790], [985, 840], [1010, 900],
  [1130, 940], [1254, 985], [1254, 1254], [0, 1254], [0, 1035], [110, 945], [250, 895], [335, 862],
  [400, 800], [440, 745], [432, 650], [418, 575], [362, 545], [360, 445],
];

function inside(x: number, y: number, poly: [number, number][]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function boxBlur(src: Float32Array, n: number, r: number): Float32Array {
  const tmp = new Float32Array(n * n), out = new Float32Array(n * n);
  const w = 2 * r + 1;
  for (let y = 0; y < n; y++) {
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[y * n + Math.min(n - 1, Math.max(0, x))];
    for (let x = 0; x < n; x++) {
      tmp[y * n + x] = sum / w;
      sum += src[y * n + Math.min(n - 1, x + r + 1)] - src[y * n + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < n; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[Math.min(n - 1, Math.max(0, y)) * n + x];
    for (let y = 0; y < n; y++) {
      out[y * n + x] = sum / w;
      sum += tmp[Math.min(n - 1, y + r + 1) * n + x] - tmp[Math.max(0, y - r) * n + x];
    }
  }
  return out;
}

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

// Line-art character for an edge, picked from the gradient direction.
function edgeChar(gx: number, gy: number): string {
  const deg = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
  if (deg < 22.5 || deg >= 157.5) return "|";
  if (deg < 67.5) return "\\";
  if (deg < 112.5) return "-";
  return "/";
}

async function buildParticles(src: string): Promise<Particle[]> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const n = N;
  // downsample in two steps so thin features (glasses, strands) survive
  const big = document.createElement("canvas");
  big.width = big.height = n * 2;
  const bctx = big.getContext("2d")!;
  bctx.imageSmoothingQuality = "high";
  bctx.drawImage(img, CROP.x, CROP.y, CROP.size, CROP.size, 0, 0, n * 2, n * 2);
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(big, 0, 0, n, n);
  const data = ctx.getImageData(0, 0, n, n).data;

  const lum = new Float32Array(n * n);
  const mask = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    lum[i] = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
    const sx = CROP.x + ((x + 0.5) / n) * CROP.size, sy = CROP.y + ((y + 0.5) / n) * CROP.size;
    mask[i] = inside(sx, sy, SILHOUETTE) ? 1 : 0;
  }

  // tone: global levels over the subject + local contrast so dark hair / hoodie folds still read
  const lit: number[] = [];
  for (let i = 0; i < n * n; i++) if (mask[i] && lum[i] > 0.12) lit.push(lum[i]);
  lit.sort((a, b) => a - b);
  const hi = lit[Math.floor(lit.length * 0.97)] ?? 0.8;
  const smooth = boxBlur(boxBlur(lum, n, 1), n, 1); // ~gaussian, kills sensor/skin noise before edges
  const wide = boxBlur(boxBlur(lum, n, 9), n, 9);
  const tone = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const v = Math.pow(Math.min(1, lum[i] / (hi * 1.1)), 0.85);
    tone[i] = Math.min(1, Math.max(0, v + (smooth[i] - wide[i]) * 3.2));
  }

  // Sobel on the smoothed image, normalised by local brightness so dark regions keep their edges
  const mag = new Float32Array(n * n), gxs = new Float32Array(n * n), gys = new Float32Array(n * n);
  const S = (x: number, y: number) => smooth[Math.min(n - 1, Math.max(0, y)) * n + Math.min(n - 1, Math.max(0, x))];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const gx = -S(x - 1, y - 1) - 2 * S(x - 1, y) - S(x - 1, y + 1) + S(x + 1, y - 1) + 2 * S(x + 1, y) + S(x + 1, y + 1);
    const gy = -S(x - 1, y - 1) - 2 * S(x, y - 1) - S(x + 1, y - 1) + S(x - 1, y + 1) + 2 * S(x, y + 1) + S(x + 1, y + 1);
    const i = y * n + x;
    gxs[i] = gx; gys[i] = gy; mag[i] = Math.hypot(gx, gy) / (wide[i] + 0.1);
  }
  const M = (x: number, y: number) => (x < 0 || y < 0 || x >= n || y >= n ? 0 : mag[y * n + x]);

  const out: Particle[] = [];
  const cx = SIZE / 2, cy = SIZE / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    if (!mask[i]) continue;
    // fade the bottom edge of the bust
    if (y > n * 0.9 && Math.random() < (y / n - 0.9) * 10) continue;

    let char = "", color = "";
    const m = mag[i];
    if (m > 0.22) {
      // thin the contour: keep only ridge cells (non-maximum suppression across the edge)
      const a = Math.atan2(gys[i], gxs[i]), dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
      if (m >= M(x + dx, y + dy) && m >= M(x - dx, y - dy)) { char = edgeChar(gxs[i], gys[i]); color = "#ebdbb2"; }
    }
    if (!char) {
      const w = tone[i];
      if (w < 0.07) continue;
      if (Math.random() > 0.2 + w * 0.8) continue; // stipple: density follows tone
      char = RAMP[Math.min(RAMP.length - 1, Math.floor(w * RAMP.length))];
      color = w > 0.62 ? "#ebdbb2" : w > 0.3 ? "#d4be98" : "#8a7c68";
    }
    const baseX = x * STEP + STEP / 2, baseY = y * STEP + STEP / 2;
    const ang = Math.atan2(baseY - cy, baseX - cx);
    const dist = Math.hypot(baseX - cx, baseY - cy) + Math.random() * 400 + 170;
    const a2 = ang + Math.random() * 2;
    const sx = cx + Math.cos(a2) * dist, sy = cy + Math.sin(a2) * dist;
    out.push({ char, x: sx, y: sy, spawnX: sx, spawnY: sy, baseX, baseY, vx: 0, vy: 0, density: Math.random() * 15 + 5, color });
  }
  return out;
}
export default function AsciiPortrait({ src = "/avatar.jpg" }: { src?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const mouse = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    let raf = 0, alive = true;
    buildParticles(src).then((p) => { if (alive) particles.current = p; }).catch(() => {});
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
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [src]);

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
        className="h-auto w-full max-w-sm cursor-pointer touch-none md:max-w-[460px]"
      />
    </div>
  );
}
