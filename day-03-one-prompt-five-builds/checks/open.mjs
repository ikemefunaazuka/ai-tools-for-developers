// Opens a build the way you would: a double click on index.html, no server, no internet.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

// npm install puppeteer   (or point PUPPETEER_FROM at a folder that already has it)
const puppeteer = createRequire(path.join(process.env.PUPPETEER_FROM || process.cwd(), 'package.json'))('puppeteer');

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function open(file, { width = 1280, height = 720, phone = false } = {}) {
  const browser = await puppeteer.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  const errors = [];
  const outside = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => /^https?:/.test(r.url()) && outside.push(r.url()));
  await page.setViewport({ width, height, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 });
  await page.goto(pathToFileURL(path.resolve(file)).href, { waitUntil: 'load' });
  await sleep(1200);
  return { browser, page, errors, outside };
}

// how many pixels run off the side, at each width
export async function sideways(page, widths) {
  const out = {};
  for (const width of widths) {
    await page.setViewport({ width, height: 800 });
    await sleep(350);
    out[width] = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  }
  return out;
}
