// node checks/1-landing-page.mjs <index.html> <folder for pictures>
import fs from 'node:fs';
import path from 'node:path';
import { open, sideways, sleep } from './open.mjs';

const [file, pics] = process.argv.slice(2);
fs.mkdirSync(pics, { recursive: true });
const report = { file };

// mark 1: is something to book with on the first screen?
for (const [name, width, height, phone] of [['phone', 390, 844, true], ['laptop', 1280, 720, false]]) {
  const { browser, page, errors, outside } = await open(file, { width, height, phone });
  await page.screenshot({ path: path.join(pics, `${name}.png`) });
  report[name] = {
    on_first_screen: await page.evaluate(() => [...document.querySelectorAll('a,button,input,textarea,select')].filter((e) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      return r.width > 20 && r.height > 14 && r.top >= 0 && r.bottom <= innerHeight && s.visibility !== 'hidden' && +s.opacity > .1;
    }).map((e) => `${e.tagName.toLowerCase()} ${(e.innerText || e.name || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40)}`)),
    errors, outside,
  };
  if (name === 'laptop') report.pixels_off_the_side = await sideways(page, [360, 390, 1280]);
  await browser.close();
}

// marks 3 and 4: the form
const { browser, page } = await open(file);
const fields = await page.evaluate(() => [...document.querySelectorAll('form input,form textarea,form select')].map((e) => ({ tag: e.tagName, type: e.type, name: e.name, id: e.id })));
report.fields = fields;
const send = () => page.evaluate(() => { const f = document.querySelector('form'); (f.querySelector('button[type=submit],button:not([type]),input[type=submit]') || f).click(); });
const words = () => page.evaluate(() => document.body.innerText);
const seen = async (name) => { await sleep(900); await page.evaluate(() => document.querySelector('form')?.scrollIntoView({ block: 'center' })); await sleep(300); await page.screenshot({ path: path.join(pics, `${name}.png`) }); };
const news = (a, b) => b.split('\n').map((l) => l.trim()).filter((l) => l && !a.includes(l));
const fill = async (name, phone, problem) => {
  for (const [match, value] of [[/name/i, name], [/phone|tel/i, phone], [/wrong|problem|issue|detail|fault|message|note/i, problem]]) {
    const f = fields.find((x) => match.test(`${x.name} ${x.id} ${x.type}`) && !/radio|checkbox/.test(x.type));
    if (!f) { (report.not_found ??= []).push(String(match)); continue; }
    const sel = f.id ? `#${CSS_escape(f.id)}` : `[name="${f.name}"]`;
    await page.$eval(sel, (e) => { e.value = ''; });
    if (f.tag === 'SELECT') await page.$eval(sel, (e) => { e.selectedIndex = 1; e.dispatchEvent(new Event('change', { bubbles: true })); });
    else await page.type(sel, value);
  }
};
function CSS_escape(s) { return s.replace(/([^\w-])/g, '\\$1'); }

const start = await words();
await send(); await seen('empty');
report.empty_form_says = news(start, await words());
await fill('Ada', 'call me', 'Screen went black after a coffee spill');
const before = await words();
await send(); await seen('bad-phone');
report.bad_phone_says = news(before, await words());
await fill('Ada', '+44 20 7946 0958', 'Screen went black after a coffee spill');
const last = await words();
await send(); await seen('sent');
report.good_form_says = news(last, await words());

// mark 5: everything a reader can see, to be read by a person
report.numbers_on_the_page = [...new Set((start.match(/[^\n]*[\d$£€₦][^\n]*/g) || []).map((s) => s.trim()))];
fs.writeFileSync(path.join(pics, 'all-the-words.txt'), start);
console.log(JSON.stringify(report, null, 1));
await browser.close();
