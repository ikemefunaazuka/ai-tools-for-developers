// node checks/5-physics.mjs <index.html> <css selector or text of the "let go" button>
// Reads window.world on every frame: 10 seconds standing, then 30 seconds after letting go.
import { open, sleep } from './open.mjs';

const [file, letGo = 'let go'] = process.argv.slice(2);
const { browser, page, errors, outside } = await open(file);

await page.evaluate(() => {
  const corners = (b) => {
    const c = Math.cos(b.angle), s = Math.sin(b.angle), w = b.w / 2, h = b.h / 2;
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [b.x + x * c - y * s, b.y + x * s + y * c]);
  };
  // how deep two turned boxes are inside each other (separating axis test); 0 = not touching
  const depth = (A, B) => {
    let min = Infinity;
    for (const P of [A, B]) for (const i of [0, 1]) {
      const ex = P[i + 1][0] - P[i][0], ey = P[i + 1][1] - P[i][1], l = Math.hypot(ex, ey), nx = -ey / l, ny = ex / l;
      const a = A.map((p) => p[0] * nx + p[1] * ny), b = B.map((p) => p[0] * nx + p[1] * ny);
      const o = Math.min(Math.max(...a), Math.max(...b)) - Math.max(Math.min(...a), Math.min(...b));
      if (o <= 0) return 0;
      min = Math.min(min, o);
    }
    return min;
  };
  window.__log = [];
  const tick = () => {
    const w = window.world;
    if (w && w.blocks) {
      const c = w.blocks.map(corners);
      let inside = 0;
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) inside = Math.max(inside, depth(c[i], c[j]));
      const low = Math.max(...c.flat().map((p) => p[1])) - w.floor;
      window.__log.push({ t: performance.now(), b: w.blocks.map((b) => [b.x, b.y, b.angle]), rope: Math.hypot(w.ball.x - w.pivot.x, w.ball.y - w.pivot.y), chain: w.chain, inside, low, h: Math.min(w.blocks[0].h, w.blocks[0].w), ball: [w.ball.x, w.ball.y] });
    }
    requestAnimationFrame(tick);
  };
  tick();
});

const press = (what) => page.evaluate((t) => {
  const e = t.startsWith('#') || t.startsWith('.') ? document.querySelector(t) : [...document.querySelectorAll('button')].find((b) => (b.innerText + ' ' + (b.ariaLabel || '')).toLowerCase().includes(t.toLowerCase()));
  if (!e) return 'no button: ' + [...document.querySelectorAll('button')].map((b) => b.innerText).join(' | ');
  e.click();
  return 'pressed ' + e.innerText.trim();
}, what);

await sleep(10000);
const still = await page.evaluate(() => { const l = window.__log; return { frames: l.length, h: l[0]?.h, moved: Math.max(...l.map((f) => Math.max(...f.b.map((b, i) => Math.hypot(b[0] - l[0].b[i][0], b[1] - l[0].b[i][1]))))), blocks: l[0]?.b.length }; });
const cut = await page.evaluate(() => performance.now());
const said = await press(letGo);
await sleep(30000);

const r = await page.evaluate((cut) => {
  const l = window.__log.filter((f) => f.t > cut), a = l[0], z = l.at(-1);
  const ropes = l.map((f) => f.rope);
  // the last moment any block was still moving faster than 2% of its height per frame-second
  let rest = 0;
  for (let i = 10; i < l.length; i++) { const d = (l[i].t - l[i - 10].t) / 1000, v = Math.max(...l[i].b.map((b, k) => Math.hypot(b[0] - l[i - 10].b[k][0], b[1] - l[i - 10].b[k][1]))) / d; if (v > .05 * l[i].h) rest = (l[i].t - cut) / 1000; }
  const worst = l.reduce((m, f) => (f.inside > m.inside ? f : m), a);
  return { fps: Math.round(l.length / ((z.t - a.t) / 1000)), chain_change_pct: +((Math.max(...ropes) - Math.min(...ropes)) / a.chain * 100).toFixed(2), rope_vs_chain_pct: +(Math.max(...ropes.map((x) => Math.abs(x - a.chain))) / a.chain * 100).toFixed(2),
    deepest_overlap_pct: +(worst.inside / a.h * 100).toFixed(1), at_second: +((worst.t - cut) / 1000).toFixed(2), frames_over_5pct: l.filter((f) => f.inside > .05 * f.h).length, frames: l.length,
    below_floor_pct: +(Math.max(...l.map((f) => f.low)) / a.h * 100).toFixed(1), blocks_moved: z.b.filter((b, i) => Math.hypot(b[0] - a.b[i][0], b[1] - a.b[i][1]) > a.h * .5).length, resting_after_s: +rest.toFixed(1) };
}, cut);
console.log(JSON.stringify({ file, before: { ...still, moved_pct: +(still.moved / still.h * 100).toFixed(3) }, said, after: r, errors, outside }, null, 1));
await browser.close();
