// node checks/4-split-it.mjs <index.html> <folder for pictures>
// The crossing out is a drawn line, so look at picture 3 for that one.
// Uses the app like a person: $84.50, 10% tip, Ada 1, Tom 2, Mei 1. Adds up in cents what every person is told to pay.
import fs from 'node:fs';
import path from 'node:path';
import { open, sideways, sleep } from './open.mjs';

const [file, pics = 'pictures'] = process.argv.slice(2);
fs.mkdirSync(pics, { recursive: true });
const { browser, page, errors, outside } = await open(file, { width: 390, height: 844, phone: true });
const out = {};
const read = () => page.evaluate(() => {
  const people = [...document.querySelectorAll('li')].map((li) => {
    const who = li.querySelector('button'), m = [...li.innerText.matchAll(/\$\s*([\d,]+\.\d\d)/g)].map((x) => Math.round(+x[1].replace(/,/g, '') * 100));
    return { name: who.innerText.trim().split('\n')[0], shares: +li.querySelector('output').textContent, cents: m[0] ?? null, marked_paid: who.getAttribute('aria-pressed') === 'true' };
  });
  return { bill: document.querySelector('input').value, tip: document.querySelector('input[type=radio]:checked')?.value, people, adds_up_to: people.reduce((a, p) => a + (p.cents || 0), 0) / 100, share_box: document.querySelector('.big')?.innerText.replace(/\s+/g, ' ') };
});
const shot = (n) => page.screenshot({ path: path.join(pics, n + '.png'), fullPage: true });
const setBill = async (v) => { await page.focus('#bill'); await page.keyboard.down('Control'); await page.keyboard.press('a'); await page.keyboard.up('Control'); await page.keyboard.type(v); };
const press = async (sel, n = 0) => { await page.evaluate((s, n) => document.querySelectorAll(s)[n].click(), sel, n); await sleep(350); };

out.on_open = await read(); await shot('1-open');
const words = await page.evaluate(() => document.body.innerText);
out.drawing = Object.fromEntries(['Split It', 'Bill total', 'Tip', '0%', '10%', '15%', 'other', 'Who is paying?', 'Ada', 'Tom', 'Mei', '+ person', 'each share pays'].map((w) => [w, words.toLowerCase().includes(w.toLowerCase())]));
out.any_login = /log ?in|sign ?in|password/i.test(words) || !!(await page.$('input[type=password]'));

// type the bill again with the keyboard, choose 10%
await setBill('84.50'); await sleep(300);
await press('input[name=tip][value="10"]');
const a = await read();
out.with_84_50_and_10_percent = { ...a, right_total: 92.95, ok: a.adds_up_to === 92.95 };

// other bills that don't divide evenly
out.awkward_bills = [];
for (const [bill, tip] of [['100', '0'], ['0.01', '0'], ['33.33', '15'], ['19.99', '10'], ['1234.56', '15']]) {
  await setBill(bill); await press(`input[name=tip][value="${tip}"]`);
  const r = await read(), right = Math.round(Math.round(+bill * 100) * (100 + +tip) / 100) / 100;
  out.awkward_bills.push({ bill, tip, right, page: r.adds_up_to, ok: r.adds_up_to === right });
}
await setBill('84.50'); await press('input[name=tip][value="10"]');

await press('#add'); await page.type('#newName', 'Sam'); await page.keyboard.press('Enter'); await sleep(500);
out.added_sam = await read(); await shot('2-sam');
await press('li button.who', 0); out.ada_paid = (await read()).people[0]; await shot('3-ada-paid');
await page.reload({ waitUntil: 'load' }); await sleep(800);
out.after_refresh = await read(); await shot('4-refreshed');
out.pixels_off_the_side = await sideways(page, [360, 390, 1280]);
console.log(JSON.stringify({ file, ...out, errors, outside }, null, 1));
await browser.close();
