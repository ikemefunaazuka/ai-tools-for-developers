// Liquid glass for the web, three levels:
//   1. bend  : backdrop-filter with an SVG displacement map. Really bends what is behind it. Chrome, Edge and other Chromium browsers.
//   2. blur  : backdrop-filter blur + bright edge. Safari, iPhone, Firefox.
//   3. solid : a plain tint. Old browsers, or a visitor who asked for less transparency.
// Inspired by Apple's Liquid Glass. Not Apple's code.
const NS = 'http://www.w3.org/2000/svg';
let box, n = 0;

export function level() {
  const has = (v) => CSS.supports('backdrop-filter', v) || CSS.supports('-webkit-backdrop-filter', v);
  if (!has('blur(1px)') || matchMedia('(prefers-reduced-transparency: reduce)').matches) return 'solid';
  // Safari and Firefox can say "yes" to url() and then draw nothing, so we also look for features only those two have.
  const safari = 'GestureEvent' in window || CSS.supports('-webkit-touch-callout', 'none'), firefox = 'mozInnerScreenX' in window;
  return !safari && !firefox && has('url(#a)') ? 'bend' : 'blur';
}

// The map is a picture. Red says how far to look sideways, green says how far up or down, grey means "don't move".
function map(w, h, r, rim) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
    const deep = r - len - Math.min(Math.max(qx, qy), 0);                      // distance in from the edge
    let nx = 0, ny = 0; if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
    const k = Math.pow(Math.min(1, Math.max(0, 1 - deep / rim)), 2);            // strong at the edge, nothing in the middle
    d[i] = 127.5 - Math.sign(px) * nx * k * 127; d[i + 1] = 127.5 - Math.sign(py) * ny * k * 127; d[i + 2] = 128; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c.toDataURL();
}

export function glass(el, o = {}) {
  const id = 'lens-' + ++n, s = { blur: 2, bend: 70, rim: 26, tint: .12, edge: .7, level: level(), ...o };
  if (!box) { box = document.createElementNS(NS, 'svg'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(box); }
  const f = document.createElementNS(NS, 'filter'); f.id = id; box.append(f);
  let size = '';
  const draw = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight), r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    if (!w || !h) return;
    const rim = Math.min(s.rim, Math.min(w, h) * .3), bend = s.bend * rim / s.rim;                    // a small lens needs a thinner rim, or it eats the whole word
    el.dataset.glass = s.level; el.style.setProperty('--tint', s.tint); el.style.setProperty('--edge', s.edge);
    let css = `blur(${Math.max(s.blur, 8)}px) saturate(1.6)`;
    if (s.level === 'bend') {
      const key = [w, h, r, rim, bend].join();
      if (key !== size) {
        size = key; for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, v);
        const pass = (k, keep, out) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${bend * k}" xChannelSelector="R" yChannelSelector="G" result="m${out}"/><feColorMatrix in="m${out}" values="${keep}" result="${out}"/>`;
        f.innerHTML = `<feImage href="${map(w, h, r, rim)}" x="0" y="0" width="${w}" height="${h}" result="map"/>`     // red, green and blue bend by slightly different amounts, like real glass
          + pass(1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 'r') + pass(.94, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 'g') + pass(.88, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 'b')
          + '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>';
      }
      css = `url(#${id}) blur(${s.blur / 2}px) saturate(1.35)`;
    }
    if (s.level === 'solid') css = 'none';
    el.style.webkitBackdropFilter = css; el.style.backdropFilter = css;
  };
  new ResizeObserver(draw).observe(el); draw();
  return { set: (x) => { Object.assign(s, x); draw(); }, get: () => ({ ...s }) };
}
