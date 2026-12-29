// Lets Claude see its own page in a hidden browser.
//   node look.mjs shot.png                          open index.html, save a picture, print any errors
//   node look.mjs shot.png --size 390x844           phone size
//   node look.mjs shot.png --wait 3000              wait before the picture (milliseconds)
//   node look.mjs shot.png --full                   the whole page, top to bottom
//   node look.mjs shot.png --do "code"              run code in the page first (await works); the value it returns is printed
//   node look.mjs shot.png --do-file steps.js       the same, from a file
// Needs puppeteer: npm install puppeteer   (or set PUPPETEER_FROM to a folder that already has it)
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const [width, height] = opt('size', '1280x720').split('x').map(Number);
const puppeteer = createRequire(path.join(process.env.PUPPETEER_FROM || process.cwd(), 'package.json'))('puppeteer');

const browser = await puppeteer.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewport({ width, height, isMobile: width < 600, hasTouch: width < 600 });
  await page.goto(pathToFileURL(path.resolve('index.html')).href, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, +opt('wait', 800)));
  const code = opt('do-file') ? fs.readFileSync(opt('do-file'), 'utf8') : opt('do');
  if (code) {
    const value = await page.evaluate((c) => new (Object.getPrototypeOf(async function () {}).constructor)(c)(), code);
    console.log('returned:', JSON.stringify(value, null, 1));
  }
  const file = a[0] && !a[0].startsWith('--') ? a[0] : 'shot.png';
  await page.screenshot({ path: file, fullPage: a.includes('--full') });
  console.log(`saved ${file} at ${width}x${height}`);
  console.log(errors.length ? 'errors:\n' + errors.join('\n') : 'no errors in the console');
} finally {
  await browser.close();
}
