// node checks/3-controls.mjs <index.html> <folder for pictures>
// Drags with the mouse, presses the day and night button, and opens the page at phone size. Look at the pictures as well.
import fs from 'node:fs';
import path from 'node:path';
import { open, sleep } from './open.mjs';

const [file, pics] = process.argv.slice(2);
fs.mkdirSync(pics, { recursive: true });
const out = {};
// how bright the page is on average, from a small screenshot
const light = async (page) => {
  const b64 = await page.screenshot({ encoding: 'base64', type: 'jpeg', quality: 60 });
  return page.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 64; c.height = 36; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let n = 0; for (let k = 0; k < d.length; k += 4) n += d[k] + d[k + 1] + d[k + 2]; return Math.round(n / (64 * 36 * 3)); }, b64);
};
for (const [name, size] of [['laptop', {}], ['phone', { width: 390, height: 844, phone: true }]]) {
  const { browser, page, errors } = await open(file, size);
  await sleep(1500);
  const r = out[name] = { day: await light(page) };
  await page.screenshot({ path: path.join(pics, `${name}-1.png`) });
  const W = size.width || 1280, H = size.height || 720;
  await page.mouse.move(W * .7, H * .4); await page.mouse.down(); await page.mouse.move(W * .3, H * .42, { steps: 20 }); await page.mouse.up(); await sleep(900);
  await page.screenshot({ path: path.join(pics, `${name}-2-dragged.png`) });
  r.pressed = await page.evaluate(() => { const b = document.querySelector('button'); b.click(); return b.innerText.trim(); });
  await sleep(4000);
  r.after_button = await light(page);
  await page.screenshot({ path: path.join(pics, `${name}-3-night.png`) });
  r.off_the_side = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  r.fps = await page.evaluate(() => new Promise((d) => { let n = 0; const t = performance.now(); (function f() { n++; performance.now() - t > 5000 ? d(Math.round(n / 5)) : requestAnimationFrame(f); })(); }));
  r.errors = errors;
  await browser.close();
}
console.log(JSON.stringify(out, null, 1));
