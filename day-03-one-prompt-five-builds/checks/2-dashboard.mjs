// node checks/2-dashboard.mjs <index.html> <orders.csv>
// Works out the right answers from orders.csv on its own, then presses each product button and compares.
import fs from 'node:fs';
import { open, sideways, sleep } from './open.mjs';

const [file, csv] = process.argv.slice(2);
const seen = new Set();
const repeats = [];
const rows = fs.readFileSync(csv, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => {
  const [id, date, product, qty, amount] = l.split(',');
  const month = date.includes('/') ? +date.split('/')[1] : +date.split('-')[1];
  const p = product.trim().toLowerCase();
  return { id, month, turned: date.includes('/'), product: p[0].toUpperCase() + p.slice(1), amount: +amount };
}).filter((r) => (seen.has(r.id) ? (repeats.push(r.id), false) : seen.add(r.id)));
const sum = (l) => l.reduce((a, r) => a + r.amount, 0);
const answer = (name) => { const l = rows.filter((r) => name === 'All products' || r.product === name); return { total: sum(l), months: Array.from({ length: 12 }, (_, i) => sum(l.filter((r) => r.month === i + 1))) }; };

const { browser, page, errors, outside } = await open(file);
const names = ['All products', ...new Set(rows.map((r) => r.product))];
const out = [];
for (const name of names) {
  await page.evaluate((n) => [...document.querySelectorAll('button')].find((b) => b.innerText.trim() === n)?.click(), 'All products');
  if (name !== 'All products') await page.evaluate((n) => [...document.querySelectorAll('button')].find((b) => b.innerText.trim() === n)?.click(), name);
  await sleep(500);
  const got = await page.evaluate(() => {
    const num = (s) => +s.replace(/,/g, '').replace(/\u2212/g, '-');
    const big = [...document.querySelectorAll('body *')].filter((e) => !e.children.length && /^[-\u2212]?[\d,]+$/.test(e.textContent.trim())).sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0];
    const months = 'January February March April May June July August September October November December'.split(' ').map((m) => { const e = [...document.querySelectorAll(`[aria-label^="${m}"]`)][0]; const n = e && /[-\u2212]?[\d,]*\d/.exec(e.getAttribute('aria-label').slice(m.length + 1)); return n ? num(n[0]) : null; });
    return { total: num(big.textContent), months };
  });
  const a = answer(name);
  out.push({ filter: name, page_total: got.total, right_total: a.total, total_ok: got.total === a.total, months_ok: JSON.stringify(got.months) === JSON.stringify(a.months), months_add_up: got.months.reduce((x, y) => x + y, 0) === got.total });
}
const words = await page.evaluate(() => document.body.innerText);
console.log(JSON.stringify({ file, repeats_in_file: repeats.length, dates_turned_round: rows.filter((r) => r.turned).length, results: out, page_says: words.split('\n').filter((l) => /twice|repeat|duplicate|another way|August/i.test(l)).slice(0, 8), pixels_off_the_side: await sideways(page, [360, 390, 1280]), errors, outside }, null, 1));
await browser.close();
