// A spring you can grab. It always starts from where the thing is now, and keeps its speed when the target changes.
export function spring(onMove, { response = .38, damping = 1, value = 0 } = {}) {
  let x = value, v = 0, to = value, raf = 0, last = 0;
  const w = 2 * Math.PI / response, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const step = (now) => {
    let dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    for (let k = 0; k < 4; k++) { const h = dt / 4; v += (-w * w * (x - to) - 2 * damping * w * v) * h; x += v * h; }
    if (Math.abs(x - to) < .0005 && Math.abs(v) < .005) { x = to; v = 0; raf = 0; onMove(x); return; }
    onMove(x); raf = requestAnimationFrame(step);
  };
  return {
    to(t, speed) { to = t; if (speed !== undefined) v = speed; if (calm.matches) { x = t; v = 0; onMove(x); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } },
    hold(t) { cancelAnimationFrame(raf); raf = 0; x = to = t; v = 0; onMove(x); },
    get value() { return x; },
  };
}
