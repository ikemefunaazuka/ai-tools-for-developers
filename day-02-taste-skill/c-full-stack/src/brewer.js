// The Plateau Glass brewer, modelled in code: no 3D file to download. Five parts, each can lift away on its own.
//   const b = createBrewer(canvas, { fit: [x, y, w, h] })   the box (0 to 1 of the canvas) the brewer should fill
//   b.set({ apart: [lid, filter, cone, collar, jug], level, stream, turn, light }); b.render();
import * as THREE from 'three';

const PARTS = ['lid', 'filter', 'cone', 'collar', 'jug'];
const LIFT = [2.75, 2.2, 0.62, 0, -0.8];              // how far each part travels when it is fully apart
const V = (x, y) => new THREE.Vector2(x, y);

// The jug's inside, from the middle of the floor up to the neck. The coffee uses the same line, so it always fits.
const INSIDE = [[0, .1], [.7, .1], [.94, .17], [1.05, .36], [1.08, .62], [1.02, .92], [.86, 1.22], [.66, 1.5], [.56, 1.72]];
const curve = (pts, n = 60) => new THREE.SplineCurve(pts.map(([x, y]) => V(x, y))).getPoints(n).map((p) => V(Math.max(0, p.x), p.y));
const radiusAt = (y) => { const c = curve(INSIDE, 120).filter((p) => p.y > .1); let k = c.findIndex((p) => p.y >= y); if (k < 1) k = k < 0 ? c.length - 1 : 1; const a = c[k - 1], b = c[k]; return a.x + (b.x - a.x) * Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y || 1))); };

function shell(inner, t) {                             // a wall with real thickness, so the glass has an inside and an outside edge
  const c = curve(inner), out = c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], d = V(b.x - a.x, b.y - a.y).normalize(); return V(Math.max(0, p.x + d.y * t), p.y - d.x * t); });
  const top = c.at(-1), o = out.at(-1), lip = []; for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8; lip.push(V((top.x + o.x) / 2 + (o.x - top.x) / 2 * Math.cos(a), Math.max(top.y, o.y) + t * .55 * Math.sin(a))); }
  return new THREE.LatheGeometry([...out, ...lip, ...c.slice().reverse()], 128);
}

function tex(w, h, paint, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }

function studio(renderer) {                            // softboxes for the reflections: long bright edges are what make glass read as glass
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0b3350);
  const box = (x, y, z, w, h, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(-6, 2, 2.5, 1.5, 9, 0xffffff, 9); box(6, 3, 1, .8, 8, 0xd8f0ff, 8); box(0, 7, 0, 6, 3, 0xffffff, 4); box(3.4, -1, -6, 2.4, 6, 0xffb45e, 3.5); box(-3, 0, -6, 1, 7, 0x8fdcff, 4); box(0, -6, 0, 9, 9, 0x0a4a6e, .8);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .015).texture; p.dispose(); return t;
}

export function createBrewer(canvas, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.film });
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05; r.localClippingEnabled = true;
  if (o.transmission) r.transmissionResolutionScale = o.transmission;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60); scene.environment = studio(r);

  // the room: deep lake blue with morning light falling through a window, so there is something behind the glass to bend
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ toneMapped: false, map: tex(2048, 2048, (g, w, h) => {
    g.fillStyle = '#07304d'; g.fillRect(0, 0, w, h);
    let q = g.createRadialGradient(w * .5, h * .5, 0, w * .5, h * .5, w * .3); q.addColorStop(0, '#1a76a0'); q.addColorStop(.45, '#0d4f76'); q.addColorStop(1, 'rgba(7,48,77,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.filter = 'blur(9px)'; g.globalCompositeOperation = 'screen';
    for (let k = 0; k < 4; k++) { const x = w * (.405 + k * .052); q = g.createLinearGradient(0, h * .33, 0, h * .66); q.addColorStop(0, 'rgba(190,235,255,0)'); q.addColorStop(.3, 'rgba(170,225,255,.2)'); q.addColorStop(.75, 'rgba(255,190,120,.2)'); q.addColorStop(1, 'rgba(255,205,140,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x + 70, h * .33); g.lineTo(x + 138, h * .33); g.lineTo(x + 38, h * .66); g.lineTo(x - 30, h * .66); g.fill(); }
  }) })); wall.position.set(0, 2, -7); scene.add(wall);
  wall.material.map.colorSpace = THREE.SRGBColorSpace;

  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 6, 5); scene.add(key);
  const warm = new THREE.DirectionalLight(0xffb066, 1.6); warm.position.set(4, 2, -3); scene.add(warm);

  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .015, transmission: 1, thickness: .22, ior: 1.48, attenuationColor: new THREE.Color(0x9fe3f5), attenuationDistance: 2.6, specularIntensity: 1, envMapIntensity: 1.25, side: THREE.DoubleSide, dispersion: .4 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xdfe7ea, metalness: 1, roughness: .24, envMapIntensity: 1.15, side: THREE.DoubleSide });
  const mesh = steel.clone(); mesh.alphaTest = .5; mesh.alphaMap = tex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); } }, [46, 15]);
  const wood = new THREE.MeshPhysicalMaterial({ roughness: .5, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .7, map: tex(1024, 256, (g, w, h) => { g.fillStyle = '#a4622f'; g.fillRect(0, 0, w, h); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 240; k++) { const y = R() * h; g.strokeStyle = R() > .5 ? `rgba(70,32,10,${.08 + R() * .22})` : `rgba(226,160,98,${.06 + R() * .16})`; g.lineWidth = .6 + R() * 2.4; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / w * Math.PI * 4 + k) * 4 + Math.sin(x / w * Math.PI * 2) * 5); g.stroke(); } }) }); wood.map.colorSpace = THREE.SRGBColorSpace;

  const root = new THREE.Group(), g = Object.fromEntries(PARTS.map((n) => { const x = new THREE.Group(); root.add(x); return [n, x]; })); scene.add(root);
  const add = (n, geo, m) => { const x = new THREE.Mesh(geo, m); g[n].add(x); return x; };

  add('jug', shell(INSIDE, .055), glass);
  add('jug', new THREE.LatheGeometry([V(0, .045), V(.72, .045), V(.8, .06), V(.72, .085), V(0, .085)], 96), glass);
  { const c = new THREE.CatmullRomCurve3([[.98, 1.18], [1.36, 1.27], [1.62, 1.04], [1.6, .66], [1.36, .42], [1.1, .4]].map(([x, y]) => new THREE.Vector3(x, y, 0))); add('jug', new THREE.TubeGeometry(c, 80, .062, 20), glass); }

  // coffee: the jug's inside, cut off flat at the level
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const coffeeM = new THREE.MeshPhysicalMaterial({ color: 0x4a1a06, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .55, clippingPlanes: [cut] });
  coffeeM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rim = 1. - abs(dot(normalize(vViewPosition), normal)); totalEmissiveRadiance += vec3(1.,.36,.05) * (.05 + pow(rim, 2.2) * .85);'); };
  const coffee = add('jug', new THREE.LatheGeometry(curve(INSIDE).map((p) => V(Math.max(0, p.x - .012), p.y + .012)), 96), coffeeM);
  const topM = coffeeM.clone(); topM.clippingPlanes = null; topM.onBeforeCompile = coffeeM.onBeforeCompile; topM.color.set(0x5c2208);
  const top = add('jug', new THREE.CircleGeometry(1, 96), topM); top.rotation.x = -Math.PI / 2;
  const stream = add('jug', new THREE.CylinderGeometry(.02, .014, 1, 16), new THREE.MeshPhysicalMaterial({ color: 0x8a3a0c, emissive: 0xc05a10, emissiveIntensity: .6, roughness: .1 }));

  add('collar', new THREE.LatheGeometry([V(.625, 1.5), V(.79, 1.52), V(.85, 1.6), V(.855, 1.86), V(.8, 1.95), V(.64, 1.97), V(.6, 1.9), V(.6, 1.56), V(.625, 1.5)], 128), wood);
  { const b = add('collar', new THREE.TorusGeometry(.858, .018, 12, 128), steel); b.rotation.x = Math.PI / 2; b.position.y = 1.73; }

  add('cone', shell([[.3, 1.72], [.36, 1.8], [.52, 2.05], [.78, 2.5], [1.04, 2.96], [1.1, 3.08]], .05), glass);
  add('filter', new THREE.CylinderGeometry(.98, .3, 1.12, 128, 1, true).translate(0, 2.48, 0), mesh);
  add('filter', new THREE.CircleGeometry(.3, 48).rotateX(-Math.PI / 2).translate(0, 1.92, 0), steel);
  add('filter', new THREE.TorusGeometry(.985, .032, 16, 128).rotateX(Math.PI / 2).translate(0, 3.05, 0), steel);
  add('filter', new THREE.TorusGeometry(.3, .026, 16, 96).rotateX(Math.PI / 2).translate(0, 1.92, 0), steel);
  add('lid', new THREE.LatheGeometry([V(0, 3.2), V(.9, 3.16), V(1.13, 3.15), V(1.16, 3.18), V(1.13, 3.215), V(.9, 3.23), V(.3, 3.3), V(0, 3.31)], 128), glass);
  add('lid', new THREE.SphereGeometry(.17, 48, 32).scale(1, .82, 1).translate(0, 3.43, 0), wood);
  add('lid', new THREE.CylinderGeometry(.075, .1, .07, 32).translate(0, 3.31, 0), steel);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: tex(512, 256, (c, w, h) => { c.setTransform(1, 0, 0, .5, 0, 0); let q = c.createRadialGradient(w / 2, h, 0, w / 2, h, w / 2); q.addColorStop(0, 'rgba(2,16,28,.8)'); q.addColorStop(.35, 'rgba(2,16,28,.42)'); q.addColorStop(1, 'rgba(2,16,28,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h * 2); }) })); shadow.position.set(0, .0, 0); shadow.rotation.x = -1.35; root.add(shadow);

  const st = { apart: [0, 0, 0, 0, 0], level: .55, stream: 0, turn: 0, light: 0, tilt: 0, fit: o.fit || [.1, .1, .8, .8], span: null, mid: null, spread: 1, sway: 0 };
  let W = 1, H = 1; const drop = new THREE.Vector3();
  const size = (w, h, dpr = 1) => { W = w; H = h; r.setPixelRatio(dpr); r.setSize(w, h, false); };

  function render() {
    const e = st.apart, y = e.map((k, i) => LIFT[i] * k * st.spread + (st.spread - 1) * k * (i === 0 ? 1.2 : 0));
    PARTS.forEach((n, i) => { g[n].position.y = y[i]; g[n].rotation.y = st.turn + (i % 2 ? -.35 : .35) * e[i] * (i === 4 ? 0 : 1); g[n].rotation.z = st.sway * e[i] * (i % 2 ? 1 : -1) * .06; });
    root.rotation.z = st.tilt;
    const lo = .04 + y[4], hi = 3.58 + y[0];                       // what has to fit in the box right now
    const [fx, fy, fw, fh] = st.fit, span = st.span || Math.max((hi - lo) / fh, 2.95 / (fw * W / H)), mid = st.mid ?? (hi + lo) / 2;      // span and mid: point the camera at one part
    const d = span / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = W / H; cam.position.set(0, mid + d * .1, d); cam.lookAt(0, mid, 0);
    cam.setViewOffset(W, H, (.5 - (fx + fw / 2)) * W, (.5 - (fy + fh / 2)) * H, W, H); cam.updateProjectionMatrix();
    wall.position.set(0, mid - d * .03, -7); const ws = Math.max(1, (d + 7) / 19); wall.scale.setScalar(ws); wall.position.x = st.light;
    const lv = .13 + st.level * 1.2; root.updateMatrixWorld(true); cut.constant = drop.set(0, lv, 0).applyMatrix4(g.jug.matrixWorld).y; coffee.visible = top.visible = st.level > .004; top.position.y = lv; top.scale.setScalar(Math.max(.01, radiusAt(lv) - .014));
    const from = 1.9; stream.visible = st.stream > .01; stream.scale.set(st.stream, Math.max(.01, from - lv), st.stream); stream.position.y = (from + lv) / 2;
    shadow.position.y = y[4]; shadow.material.opacity = 1 - e[4] * .55;
    r.render(scene, cam);
  }
  // where a part sits on the canvas (0 to 1), for the HTML labels
  const spot = (i, dx = 0) => { const p = new THREE.Vector3(dx, [3.22, 2.55, 2.45, 1.74, .7][i] + g[PARTS[i]].position.y, 0).project(cam); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
  return { where: (i) => g[PARTS[i]].position.y + [3.28, 2.48, 2.4, 1.73, .9][i], set: (s) => Object.assign(st, s), get: () => st, size, render, spot, dispose: () => r.dispose(), gl: r };
}
