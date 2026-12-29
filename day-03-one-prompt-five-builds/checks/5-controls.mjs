// node checks/5-controls.mjs <index.html> <folder for pictures>
// Drags the ball, lets go in slow motion, starts again, and looks at a phone-size screen.
import fs from 'node:fs';
import path from 'node:path';
import { open, sideways, sleep } from './open.mjs';

const [file, pics = 'pictures'] = process.argv.slice(2);
fs.mkdirSync(pics, { recursive: true });
const { browser, page, errors, outside } = await open(file);
const shot = (n) => page.screenshot({ path: path.join(pics, n + '.png') });
const press = (t) => page.evaluate((t) => [...document.querySelectorAll('button')].find((b) => b.innerText.toLowerCase().includes(t)).click(), t);
const world = () => page.evaluate(() => JSON.parse(JSON.stringify(window.world)));
// how far the ball travels in one second after letting go
const travel = async () => { await press('let go'); return page.evaluate(() => new Promise((ok) => { const t0 = performance.now(); let d = 0, p = { ...world.ball }; const f = () => { d += Math.hypot(world.ball.x - p.x, world.ball.y - p.y); p = { ...world.ball }; performance.now() - t0 < 1000 ? requestAnimationFrame(f) : ok(d); }; f(); })); };

const out = {}, start = await world();
await shot('1-start');
// the page draws in its own units, so find the ball on the screen by trying points until the drag moves it
const box = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.width, r.height]; });
let grip = null;
for (let y = 40; y < box[1] && !grip; y += 24) for (let x = 20; x < box[0]; x += 24) { await page.mouse.move(x, y); if (await page.evaluate(() => getComputedStyle(document.querySelector('canvas')).cursor) === 'grab') { grip = [x, y]; break; } }
out.found_ball_at = grip;
if (grip) { await page.mouse.down(); await page.mouse.move(grip[0] + 60, grip[1] + 110, { steps: 12 }); await page.mouse.up(); await sleep(300); const w = await world(); out.drag_moved_ball = +Math.hypot(w.ball.x - start.ball.x, w.ball.y - start.ball.y).toFixed(3); out.chain_after_drag = +(Math.hypot(w.ball.x - w.pivot.x, w.ball.y - w.pivot.y) / w.chain).toFixed(4); out.ball_radius = w.ball.r; await shot('2-dragged'); }
await press('start again'); await sleep(500);
out.normal_travel_1s = +(await travel()).toFixed(3); await shot('3-swing'); await sleep(2500); await shot('4-fallen');
await press('start again'); await sleep(500);
const back = await world(); out.start_again_puts_tower_back = Math.max(...back.blocks.map((b, i) => Math.hypot(b.x - start.blocks[i].x, b.y - start.blocks[i].y)));
await press('slow'); out.slow_travel_1s = +(await travel()).toFixed(3); await press('slow');
out.pixels_off_the_side = await sideways(page, [360, 390, 1280]);
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await page.reload(); await sleep(800); await shot('5-phone');
console.log(JSON.stringify({ file, ...out, errors, outside }, null, 1));
await browser.close();
