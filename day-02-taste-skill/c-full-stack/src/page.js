import { createBrewer } from './brewer.js';
import { glass, level } from './lens.js';
import { spring } from './spring.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => (x = clamp(x)) * x * (3 - 2 * x), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
document.documentElement.classList.add('js');

// ---------------------------------------------------------------- glass controls
glass($('.menu'), { bend: 60, rim: 22, blur: 3, tint: .14 });
const menu = $('.menu'), lights = $$('[data-light]'), shade = () => menu.classList.toggle('light', lights.some((s) => { const r = s.getBoundingClientRect(); return r.top < 50 && r.bottom > 50; }));
addEventListener('scroll', shade, { passive: true }); shade();
glass($('.thumb'), { bend: 90, rim: 46, blur: 0, tint: .06 });

// ---------------------------------------------------------------- the 3D brewer: hero, take it apart, pour
const story = $('.story'), stage = $('.stage'), parts = $$('.parts li'), heroEl = $('.hero'), apartEl = $('.apart'), pourEl = $('.pour');
let brewer = null, seen = true, dirty = true, amount = .52, pouring = 0;
const wide = () => innerWidth >= 900;
const FIT = () => wide() ? { hero: [.52, .16, .4, .7], apart: [.3, .13, .4, .76], pour: [.08, .14, .4, .7] } : { hero: [.1, .625, .8, .345], apart: [.02, .235, .62, .665], pour: [.1, .12, .8, .42] };
function start() {
  try {
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); brewer = createBrewer(c, { transmission: wide() ? 1 : .6 });
    const fit = () => { brewer.size(stage.clientWidth, stage.clientHeight, Math.min(devicePixelRatio, wide() ? 1.5 : 1.25)); dirty = true; };
    fit(); addEventListener('resize', fit); stage.prepend(c);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = true; }).observe(stage);
    addEventListener('scroll', () => { dirty = true; }, { passive: true });
    frame(); requestAnimationFrame(() => stage.classList.add('live'));
  } catch (e) { stage.classList.add('still'); }                                        // no WebGL: the still picture stays
}
let t0 = performance.now(), sway = 0;
function frame(now = performance.now()) {
  requestAnimationFrame(frame); if (!seen || document.hidden) { t0 = now; return; }
  const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
  if (pouring || !dirty) { sway += dt; } if (!dirty && !pouring && !settling) { if (now - lastIdle < 33) return; lastIdle = now; }
  const F = FIT(), top = -story.getBoundingClientRect().top, vh = innerHeight, a0 = apartEl.offsetTop, a1 = a0 + apartEl.offsetHeight - vh, p0 = pourEl.offsetTop;
  const inA = ease((top - a0 + vh * .8) / (vh * .8)), k = clamp((top - a0) / (a1 - a0)), inP = ease((top - a1) / (p0 - a1));
  const e = [0, 1, 2, 3, 4].map((i) => ease((k - .04 - i * .13) / .16) * (1 - ease((k - .84) / .14)));     // lifts one by one, then closes again. Scroll back and it runs backwards.
  const fit = inP > 0 ? mix(F.apart, F.pour, inP) : mix(F.hero, F.apart, inA);
  brewer.set({ apart: e, fit, level: amount, stream: pourS.value, turn: calm ? 0 : top / vh * .5 + Math.sin(now / 5200) * .1, light: Math.sin(now / 7000) * .35, sway: calm ? 0 : Math.sin(now / 1700) });
  brewer.render(); dirty = false;
  const on = k > .84 ? -1 : Math.min(4, Math.floor((k - .04) / .13)), show = inA > .9 && inP < .1;
  parts.forEach((li, i) => { const [x, y] = brewer.spot(i, wide() ? 1.5 : 1.25); li.style.transform = `translate(${x * stage.clientWidth}px, ${y * stage.clientHeight}px) translateY(-50%)`; li.classList.toggle('on', show && i <= on); li.classList.toggle('now', i === on); });
}
let lastIdle = 0, settling = false;
const pourS = spring(() => { dirty = true; }, { response: .3 });
if (calm) stage.classList.add('still'); 
(window.requestIdleCallback || setTimeout)(start);

// ---------------------------------------------------------------- press to pour: let go at any moment
const pourB = $('#pour'), say = $('#said'); let lastP = 0;
const words = () => amount < .2 ? 'Barely a sip.' : amount < .45 ? 'One small cup.' : amount < .7 ? 'Enough to share.' : amount < .97 ? 'Nearly at the collar.' : 'Full. Stop there.';
function pourOn() { if (pouring) return; pouring = 1; pourB.classList.add('down'); pourS.to(1); lastP = performance.now(); requestAnimationFrame(pourStep); }
function pourOff() { if (!pouring) return; pouring = 0; pourB.classList.remove('down'); pourS.to(0); say.textContent = words(); }
function pourStep(now) { if (!pouring) return; amount = clamp(amount + (now - lastP) / 1000 * .24, 0, 1); lastP = now; say.textContent = words(); dirty = true; if (amount >= 1) return pourOff(); requestAnimationFrame(pourStep); }
pourB.addEventListener('pointerdown', (e) => { pourB.setPointerCapture(e.pointerId); if (amount >= 1) amount = .02; pourOn(); }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((x) => pourB.addEventListener(x, pourOff));
pourB.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (amount >= 1) amount = .02; pourOn(); } }); pourB.addEventListener('keyup', pourOff); pourB.addEventListener('contextmenu', (e) => e.preventDefault());
$('#empty').addEventListener('click', () => { const from = spring((v) => { amount = v; dirty = true; }, { response: .7, value: amount }); from.to(0); say.textContent = 'Empty. Pour again.'; });

// ---------------------------------------------------------------- cups: a real range input, with a glass lens riding on top
const cups = $('#cups'), row = $('.cups'), lens = $('.thumb'), note = $('#cupnote');
const NOTE = ['One cup. The coffee stays low in the jug, so keep the lid on.', 'Two cups. Fill to the widest part of the jug.', 'Three cups. Stop where the glass starts to narrow.', 'Four cups. Fill to just under the wooden collar.'];
const place = (v) => { lens.style.transform = `translate(${(v - 1) / 3 * (row.clientWidth - lens.offsetWidth)}px, 0)`; };
const slide = spring(place, { response: .42, damping: .82, value: 2 });
cups.addEventListener('input', () => { const v = +cups.value, n = Math.round(v); slide.hold(v); note.textContent = NOTE[n - 1]; cups.setAttribute('aria-valuetext', NOTE[n - 1]); });
cups.addEventListener('change', () => { const n = Math.round(+cups.value); cups.value = n; slide.to(n); $('#size').value = n; });
cups.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = clamp(Math.round(+cups.value) + d, 1, 4); cups.value = n; slide.to(n); note.textContent = NOTE[n - 1]; $('#size').value = n; });
addEventListener('resize', () => place(slide.value)); place(2);

// ---------------------------------------------------------------- lens lab
const lab = $('.lab'), pane = $('.pane'), field = $('.field'), g2 = glass(pane, { bend: 110, rim: 44, blur: 1, tint: .08, edge: .8 }), code = $('#css');
const lv = level(); $('#lv').textContent = { bend: 'Your browser can bend light, so you see the full effect.', blur: 'Your browser can’t bend light yet, so you see the blurred version. It still works.', solid: 'You see the solid version, because this browser or your settings ask for it.' }[lv];
function css() { const s = g2.get(); code.textContent = `.glass {\n  background: rgb(255 255 255 / ${(+s.tint).toFixed(2)});\n  box-shadow: inset 0 1px 1px rgb(255 255 255 / ${(+s.edge).toFixed(2)});\n  -webkit-backdrop-filter: blur(${Math.max(8, s.blur)}px);\n  backdrop-filter: blur(${Math.max(8, s.blur)}px);\n}\n.can-bend .glass {\n  backdrop-filter: url(#lens) blur(${s.blur / 2}px);\n}`; }
$$('.lab input[type=range]').forEach((i) => i.addEventListener('input', () => { g2.set({ [i.name]: +i.value }); css(); })); css();
$('#bendon').addEventListener('change', (e) => g2.set({ level: e.target.checked ? lv : lv === 'solid' ? 'solid' : 'blur' })); if (lv !== 'bend') { $('#bendon').checked = false; $('#bendon').disabled = true; }
$('#copy').addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(code); b.textContent = 'Press Ctrl C'; } setTimeout(() => { b.textContent = 'Copy the CSS'; }, 1600); });
{ let gx = 0, gy = 0, x = .5, y = .5; const put = () => { pane.style.left = x * 100 + '%'; pane.style.top = y * 100 + '%'; };
  pane.addEventListener('pointerdown', (e) => { pane.setPointerCapture(e.pointerId); const r = pane.getBoundingClientRect(); gx = e.clientX - r.left - r.width / 2; gy = e.clientY - r.top - r.height / 2; });
  pane.addEventListener('pointermove', (e) => { if (!pane.hasPointerCapture(e.pointerId)) return; const r = field.getBoundingClientRect(); x = clamp((e.clientX - gx - r.left) / r.width, .1, .9); y = clamp((e.clientY - gy - r.top) / r.height, .15, .85); put(); });
  pane.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.06], ArrowDown: [0, .06] }[e.key]; if (d) { e.preventDefault(); x = clamp(x + d[0], .1, .9); y = clamp(y + d[1], .15, .85); put(); } }); put(); }

// ---------------------------------------------------------------- order sheet: grows out of the button, can be caught halfway
const sheet = $('#sheet'), card = $('.card'), veil = $('.veil'); let from = null, back = null, open = false;
const sp = spring((p) => { const r = card.offsetHeight, k = clamp(p, 0, 1.06), f = from; if (!f) return; const sx = f.width / card.offsetWidth, w = innerWidth / 2, cx = f.left + f.width / 2 - w, cy = f.top + f.height / 2 - (innerHeight - r / 2); const m = 1 - k;
  card.style.transform = `translate(${cx * m}px, ${cy * m}px) scale(${sx + (1 - sx) * k}, ${f.height / r + (1 - f.height / r) * k})`; card.style.opacity = clamp(k * 4); veil.style.opacity = clamp(k); $('.in').style.opacity = clamp((k - .55) / .35); if (!open && p < .004) { sheet.close(); back?.focus({ preventScroll: true }); } }, { response: .42, damping: .9 });
$$('[data-order]').forEach((b) => b.addEventListener('click', () => { back = b; from = b.getBoundingClientRect(); open = true; if (!sheet.open) sheet.showModal(); $('.done').hidden = true; $('form').hidden = false; sp.to(1); }));
const shut = () => { open = false; sp.to(0); }; $('#x').addEventListener('click', shut); veil.addEventListener('click', shut); sheet.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
{ let y0 = 0, last = 0, tl = 0, v = 0, on = false; const grip = $('.grip');
  grip.addEventListener('pointerdown', (e) => { grip.setPointerCapture(e.pointerId); on = true; y0 = e.clientY; last = e.clientY; tl = e.timeStamp; v = 0; });
  grip.addEventListener('pointermove', (e) => { if (!on) return; const d = e.clientY - y0; v = (e.clientY - last) / Math.max(1, e.timeStamp - tl); last = e.clientY; tl = e.timeStamp; card.style.transform = `translateY(${d > 0 ? d : d * .18}px)`; veil.style.opacity = clamp(1 - d / card.offsetHeight); });
  const end = (e) => { if (!on) return; on = false; const d = e.clientY - y0; const s = spring((p) => { card.style.transform = `translateY(${p}px)`; if (!open && p > card.offsetHeight - 2 && sheet.open) { sheet.close(); sp.hold(0); back?.focus({ preventScroll: true }); } }, { value: d, response: .36 }); if (d + v * 180 > card.offsetHeight * .4) { open = false; s.to(card.offsetHeight + 40, v * 1000); } else s.to(0, v * 1000); };
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end); }
$('form').addEventListener('submit', (e) => { e.preventDefault(); $('form').hidden = true; $('.done').hidden = false; $('.done').focus(); });
