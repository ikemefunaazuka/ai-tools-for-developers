// node checks/3-harbour.mjs <index.html> <folder for pictures> [most seconds to wait]
// Reads window.harbour on every frame until three boats have gone through, and takes pictures while each boat is at the bridge.
import fs from 'node:fs';
import path from 'node:path';
import { open, sleep } from './open.mjs';

const [file, pics, most = '180'] = process.argv.slice(2);
fs.mkdirSync(pics, { recursive: true });
const { browser, page, errors, outside } = await open(file);

await page.evaluate(() => {
  window.__h = { frames: 0, t0: performance.now(), carsWhileOpen: 0, boatWhileNotOpen: 0, lowestOpenWithBoat: 1, crossings: 0, most: 0, was: false, slow: 0, last: performance.now() };
  const tick = () => {
    const s = window.harbour, h = window.__h, n = performance.now();
    if (n - h.last > 34) h.slow++;
    h.last = n; h.frames++;
    if (s) {
      h.most = Math.max(h.most, s.bridgeOpen);
      if (s.carsOnBridge > 0 && s.bridgeOpen > .005) h.carsWhileOpen++;
      if (s.boatAtBridge) { h.lowestOpenWithBoat = Math.min(h.lowestOpenWithBoat, s.bridgeOpen); if (s.bridgeOpen < .9) h.boatWhileNotOpen++; }
      if (h.was && !s.boatAtBridge) h.crossings++;
      h.was = !!s.boatAtBridge;
    }
    requestAnimationFrame(tick);
  };
  tick();
});

const t0 = Date.now();
let n = 0, shotAt = 0;
await page.screenshot({ path: path.join(pics, 'start.png') });
while ((Date.now() - t0) / 1000 < +most) {
  await sleep(250);
  const s = await page.evaluate(() => ({ ...window.harbour, crossings: window.__h.crossings }));
  if (s.crossings >= 3) break;
  if (s.boatAtBridge && Date.now() - shotAt > 1500 && n < 9) { shotAt = Date.now(); await page.screenshot({ path: path.join(pics, `boat-${++n}.png`) }); }
}
const h = await page.evaluate(() => ({ ...window.__h, now: performance.now() }));
console.log(JSON.stringify({ file, harbour: h.most > 0, crossings: h.crossings, seconds: Math.round((Date.now() - t0) / 1000), average_fps: Math.round(h.frames / ((h.now - h.t0) / 1000)), frames_slower_than_30: h.slow, frames: h.frames,
  frames_with_a_car_on_an_open_bridge: h.carsWhileOpen, frames_with_a_boat_and_bridge_under_90pct: h.boatWhileNotOpen, lowest_opening_with_boat: h.lowestOpenWithBoat, errors, outside }, null, 1));
await browser.close();
