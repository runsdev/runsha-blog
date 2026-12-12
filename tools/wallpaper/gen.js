// Draws an original seaside-hill scene as SVG, in three times of day.
// usage: node gen.js <outDir>
const fs = require('fs'), path = require('path');
const out = process.argv[2];
const W = 2560, H = 1440, HZ = 950;
const f = (n) => String(Math.round(n * 10) / 10);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noise(seed) { const r = rng(seed), v = Array.from({ length: 512 }, () => r()); return (x) => { const i = Math.floor(x), t = x - i, s = t * t * (3 - 2 * t); const a = v[((i % 512) + 512) % 512], b = v[(((i + 1) % 512) + 512) % 512]; return a + (b - a) * s; }; }
function fbm(seed, oct = 4) { const n = noise(seed); return (x) => { let s = 0, a = 0.5, fr = 1, tot = 0; for (let o = 0; o < oct; o++) { s += a * n(x * fr + o * 17.3); tot += a; a *= 0.5; fr *= 2.03; } return s / tot; }; }
const stops = (arr) => arr.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');

function ridge({ y, amp, freq, seed, x0 = 0, x1 = W, taper = 0, step = 12, oct = 4, base = 0.15 }) {
  const n = fbm(seed, oct); let d = `M${f(x0)} ${y + 3}`;
  for (let x = x0; x <= x1; x += step) {
    const t = (x - x0) / (x1 - x0); const env = taper ? Math.pow(Math.max(0, Math.sin(Math.PI * t)), taper) : 1;
    d += `L${f(x)} ${f(y - amp * (base + (1 - base) * n(x * freq)) * env)}`;
  }
  return d + `L${f(x1)} ${y + 3}Z`;
}

// A heap of round puffs. Each level is drawn as an "under" layer (the lit or shaded
// crescent) and then the body, top level first, so lower puffs overlap upper ones.
function heap(R, { x, base, w, h, lean = 0, narrow = 0.7, pow = 1.25, r0 = 1 }) {
  const levels = Math.max(3, Math.round(h / 62)); const rows = [];
  for (let k = levels - 1; k >= 0; k--) {
    const t = k / (levels - 1); const half = (w / 2) * (1 - narrow * Math.pow(t, pow));
    const r = (h / levels) * 1.28 * (1 - 0.34 * t) * r0; const m = Math.max(1, Math.round((half * 2) / (r * 1.05))); const row = [];
    for (let i = 0; i < m; i++) {
      const rr = r * (0.78 + 0.5 * R());
      row.push([x + lean * t - half + ((i + 0.5) / m) * 2 * half + (R() - 0.5) * r * 0.6, base - t * h * 0.86 - rr * 0.25 + (R() - 0.5) * r * 0.35, rr]);
    }
    rows.push(row);
  }
  return rows;
}
function drawHeap(rows, { body, under, ox, oy, scale = 0.97 }) {
  let s = '';
  for (const row of rows) {
    s += `<g fill="${under}">` + row.map(([cx, cy, r]) => `<circle cx="${f(cx + ox)}" cy="${f(cy + oy)}" r="${f(r)}"/>`).join('') + '</g>';
    s += `<g fill="${body}">` + row.map(([cx, cy, r]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * scale)}"/>`).join('') + '</g>';
  }
  return s;
}
function pole(x, top, ground, s, P, { transformer = false, lamp = false } = {}) {
  const w = 12 * s; let g = `<g fill="${P.pole}">`;
  g += `<rect x="${f(x - w / 2)}" y="${f(top)}" width="${f(w)}" height="${f(ground - top + 30)}"/>`;
  const arms = [[26 * s, 132 * s], [70 * s, 98 * s]];
  for (const [dy, aw] of arms) {
    g += `<rect x="${f(x - aw / 2)}" y="${f(top + dy)}" width="${f(aw)}" height="${f(7 * s)}"/>`;
    for (const k of [-0.46, -0.2, 0.2, 0.46]) g += `<rect x="${f(x + aw * k - 3 * s)}" y="${f(top + dy - 11 * s)}" width="${f(6 * s)}" height="${f(12 * s)}" rx="${f(2 * s)}"/>`;
  }
  if (transformer) g += `<rect x="${f(x - 42 * s)}" y="${f(top + 118 * s)}" width="${f(32 * s)}" height="${f(52 * s)}" rx="${f(6 * s)}"/><rect x="${f(x - 14 * s)}" y="${f(top + 136 * s)}" width="${f(14 * s)}" height="${f(5 * s)}"/>`;
  if (lamp) g += `<path d="M${f(x)} ${f(top + 190 * s)}q${f(34 * s)} ${f(-22 * s)} ${f(62 * s)} ${f(-6 * s)}" fill="none" stroke="${P.pole}" stroke-width="${f(5 * s)}"/><rect x="${f(x + 50 * s)}" y="${f(top + 181 * s)}" width="${f(26 * s)}" height="${f(8 * s)}" rx="${f(3 * s)}"/>`;
  g += '</g>';
  if (lamp && P.lamp) g += `<circle cx="${f(x + 63 * s)}" cy="${f(top + 193 * s)}" r="${f(120 * s)}" fill="url(#lampglow)"/><ellipse cx="${f(x + 63 * s)}" cy="${f(top + 191 * s)}" rx="${f(10 * s)}" ry="${f(4 * s)}" fill="${P.lampCore}"/>`;
  return g;
}
function wire(x1, y1, x2, y2, sag) { return `M${f(x1)} ${f(y1)}Q${f((x1 + x2) / 2)} ${f((y1 + y2) / 2 + sag)} ${f(x2)} ${f(y2)}`; }
function cedar(x, ground, h, w, R) {
  const tiers = 5; let d = `M${f(x)} ${f(ground - h)}`; const L = [], Rr = [];
  for (let i = 1; i <= tiers; i++) { const t = i / tiers, ww = w * (0.25 + 0.75 * t) * (0.85 + 0.3 * R()), y = ground - h + h * t * 0.92; Rr.push(`L${f(x + ww / 2)} ${f(y)}L${f(x + ww * 0.22)} ${f(y - h * 0.035)}`); L.unshift(`L${f(x - ww * 0.22)} ${f(y - h * 0.035)}L${f(x - ww / 2)} ${f(y)}`); }
  return d + Rr.join('') + `L${f(x + w * 0.07)} ${f(ground - h * 0.08)}L${f(x + w * 0.07)} ${f(ground + 30)}L${f(x - w * 0.07)} ${f(ground + 30)}L${f(x - w * 0.07)} ${f(ground - h * 0.08)}` + L.join('') + 'Z';
}

function scene(P) {
  const R = rng(P.seed || 11); let s = '';
  s += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs>`;
  s += `<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${HZ}">${stops(P.sky)}</linearGradient>`;
  s += `<linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="${HZ}" x2="0" y2="${H}">${stops(P.sea)}</linearGradient>`;
  s += `<radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.gr}">${stops(P.sun.glow)}</radialGradient>`;
  s += `<radialGradient id="lampglow">${stops([[0, P.lampGlow, 0.7], [0.35, P.lampGlow, 0.22], [1, P.lampGlow, 0]])}</radialGradient>`;
  s += `<linearGradient id="haze" gradientUnits="userSpaceOnUse" x1="0" y1="${HZ - 150}" x2="0" y2="${HZ + 40}">${stops([[0, P.haze, 0], [0.8, P.haze, P.hazeA], [1, P.haze, 0]])}</linearGradient>`;
  s += `<linearGradient id="hill" gradientUnits="userSpaceOnUse" x1="0" y1="980" x2="0" y2="${H}">${stops(P.hill)}</linearGradient>`;
  P.clouds.forEach((c, i) => { s += `<linearGradient id="c${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(c.base - c.h)}" x2="0" y2="${f(c.base)}">${stops([[0, c.body[0]], [1, c.body[1]]])}</linearGradient>`; });
  s += `<filter id="puff" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="0.9"/></filter>`;
  s += `<filter id="streak" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="2.2"/></filter>`;
  s += '</defs>';
  s += `<rect width="${W}" height="${HZ + 4}" fill="url(#sky)"/>`;

  // stars
  if (P.stars) {
    const cls = [[1.6, 0.45], [2.4, 0.7], [3.6, 0.95]];
    cls.forEach(([sw, op], ci) => {
      let d = ''; const n = Math.round(P.stars * [190, 90, 34][ci]);
      for (let i = 0; i < n; i++) { const y = Math.pow(R(), 1.7) * HZ * P.starDepth; d += `M${f(R() * W)} ${f(y)}h.01`; }
      s += `<path d="${d}" stroke="${P.starColor}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}" fill="none"/>`;
    });
    if (P.milky) { let d = ''; for (let i = 0; i < 900; i++) { const t = R(), u = (R() + R() + R() - 1.5) * 170; d += `M${f(250 + t * 1700 + u * 0.45)} ${f(620 - t * 560 + u)}h.01`; } s += `<path d="${d}" stroke="${P.starColor}" stroke-width="1.5" stroke-linecap="round" opacity=".42" fill="none"/>`; }
    for (const [x, y, r] of P.sparkles || []) s += `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${P.starColor}"/>`;
  }
  if (P.comet) s += `<linearGradient id="comet" gradientUnits="userSpaceOnUse" x1="${P.comet[0]}" y1="${P.comet[1]}" x2="${P.comet[2]}" y2="${P.comet[3]}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient><path d="M${P.comet[0]} ${P.comet[1]}L${P.comet[2]} ${P.comet[3]}" stroke="url(#comet)" stroke-width="3.2" stroke-linecap="round"/><circle cx="${P.comet[2]}" cy="${P.comet[3]}" r="3.4" fill="#fff"/>`;
  if (P.moon) { const m = P.moon; s += `<radialGradient id="moonglow" gradientUnits="userSpaceOnUse" cx="${m.x}" cy="${m.y}" r="${m.r * 5}">${stops([[0, m.color, m.halo], [0.3, m.color, m.halo * 0.35], [1, m.color, 0]])}</radialGradient><circle cx="${m.x}" cy="${m.y}" r="${m.r * 5}" fill="url(#moonglow)"/>`; s += m.cut ? `<path d="M${m.x} ${m.y - m.r}A${m.r} ${m.r} 0 0 1 ${m.x} ${m.y + m.r}A${f(m.r * m.cut)} ${f(m.r * m.cut)} 0 0 0 ${m.x} ${m.y - m.r}Z" fill="${m.color}" transform="rotate(${m.rot} ${m.x} ${m.y})"/>` : `<circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="${m.color}"/>`; }

  // sun and its glow
  s += `<rect width="${W}" height="${HZ + 4}" fill="url(#glow)"/>`;
  if (P.sun.r) s += `<circle cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.r}" fill="${P.sun.core}"/>`;

  // high streaks
  s += `<g filter="url(#streak)" fill="${P.cirrus}" opacity="${P.cirrusA}">`;
  for (let i = 0; i < P.cirrusN; i++) { const x = R() * W, y = 170 + R() * 470, rx = 190 + R() * 420; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(5 + R() * 11)}" transform="rotate(${f(-7 + R() * 4)} ${f(x)} ${f(y)})"/>`; }
  s += '</g>';

  // heaped clouds
  P.clouds.forEach((c, i) => {
    const rows = heap(rng(c.seed), c); const dx = P.sun.x - c.x, dy = P.sun.y - (c.base - c.h / 2), L = Math.hypot(dx, dy) || 1;
    const ox = P.underToSun ? (dx / L) * c.rim : -(dx / L) * c.rim * 0.5, oy = P.underToSun ? (dy / L) * c.rim : c.rim;
    s += `<g filter="url(#puff)"><clipPath id="k${i}"><rect x="0" y="0" width="${W}" height="${f(c.base)}"/></clipPath><g clip-path="url(#k${i})">${drawHeap(rows, { body: `url(#c${i})`, under: c.under, ox, oy })}</g></g>`;
  });
  // flat bands near the horizon
  s += '<g filter="url(#streak)">';
  for (const [x, y, rx, ry] of P.bands) s += `<ellipse cx="${x}" cy="${y + (P.underToSun ? 7 : -5)}" rx="${rx}" ry="${ry}" fill="${P.band[1]}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${P.band[0]}"/>`;
  s += '</g>';

  // far land, haze, sea
  s += `<path d="${ridge({ y: HZ, amp: 96, freq: 0.0016, seed: 21, oct: 4 })}" fill="${P.far[0][0]}" opacity="${P.far[0][1]}"/>`;
  s += `<path d="${ridge({ y: HZ, amp: 190, freq: 0.0022, seed: 33, x0: -80, x1: 1340, taper: 0.55 })}" fill="${P.far[1][0]}" opacity="${P.far[1][1]}"/>`;
  s += `<path d="${ridge({ y: HZ, amp: 70, freq: 0.004, seed: 52, x0: 1560, x1: 2060, taper: 0.7 })}" fill="${P.far[3][0]}" opacity="${P.far[3][1]}"/>`;
  s += `<rect x="0" y="${HZ - 150}" width="${W}" height="190" fill="url(#haze)"/>`;
  s += `<rect x="0" y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#sea)"/>`;
  { // light on the water
    let d = ''; for (let i = 0; i < 150; i++) { const t = Math.pow(R(), 1.5), y = HZ + 6 + t * 330, sp = 26 + t * 250, x = P.sun.x + (R() + R() - 1) * sp, w = 10 + R() * (26 + t * 70); d += `M${f(x - w / 2)} ${f(y)}h${f(w)}`; }
    s += `<path d="${d}" stroke="${P.glint}" stroke-width="3" stroke-linecap="round" opacity="${P.glintA}" fill="none"/>`;
    let e = ''; for (let i = 0; i < 110; i++) { const t = R(), y = HZ + 10 + t * 300, w = 16 + R() * 60 * (0.4 + t); e += `M${f(R() * W)} ${f(y)}h${f(w)}`; }
    s += `<path d="${e}" stroke="${P.ripple}" stroke-width="2" stroke-linecap="round" opacity="${P.rippleA}" fill="none"/>`;
  }
  // near headland with a small town
  s += `<path d="${ridge({ y: HZ + 26, amp: 250, freq: 0.0031, seed: 71, x0: -200, x1: 900, taper: 0.5 })}" fill="${P.far[2][0]}" opacity="${P.far[2][1]}"/>`;
  if (P.lights) { let d = ''; for (let i = 0; i < P.lightsN; i++) { const x = 60 + Math.pow(R(), 0.8) * 760; d += `M${f(x)} ${f(HZ + 22 - R() * (58 * (1 - x / 900)))}h.01`; } s += `<path d="${d}" stroke="${P.lights}" stroke-width="4.2" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${P.lights}" stroke-width="13" stroke-linecap="round" opacity=".16" fill="none"/>`; }

  // foreground slope
  const hn = fbm(91, 3), g2 = fbm(97, 2);
  const hillY = (x) => 1016 + 24 * Math.sin(x / 300) + (x > 520 ? Math.pow((x - 520) / 2040, 1.35) * 400 : -((520 - x) / 520) * 18) + (hn(x * 0.004) - 0.5) * 46;
  let hd = `M-10 ${H + 10}`; for (let x = -10; x <= W + 10; x += 7) hd += `L${x} ${f(hillY(x) - 9 * g2(x * 0.19))}`; hd += `L${W + 10} ${H + 10}Z`;
  // poles sit behind the grass edge
  const poles = [[452, 596, 1.0], [1035, 900, 0.7], [1452, 1062, 0.5], [1760, 1172, 0.37]];
  let wires = '';
  for (let i = 0; i < poles.length; i++) {
    const [x, top, sc] = poles[i]; const a = i ? poles[i - 1] : [-140, 520, 1.25];
    for (const [k, arm] of [[-0.46, 0], [0.46, 0], [-0.46, 1], [0.2, 1]]) { const aw = [132, 98][arm], dy = [26, 70][arm] - 11; wires += wire(a[0] + aw * k * a[2], a[1] + dy * a[2], x + aw * k * sc, top + dy * sc, 46 * (a[2] + sc) * 0.5 + (arm ? 8 : 0)); }
  }
  s += `<path d="${wires}" fill="none" stroke="${P.pole}" stroke-width="2.4" opacity=".92"/>`;
  poles.forEach(([x, top, sc], i) => { s += pole(x, top, hillY(x), sc, P, { transformer: i === 0, lamp: i < 2 }); });
  // a small house
  { const x = 760, y = hillY(800) + 4; s += `<rect x="${x}" y="${f(y - 64)}" width="124" height="80" fill="${P.wall || P.pole}"/><path d="M${x - 16} ${y - 62}L${x + 62} ${y - 104}L${x + 140} ${y - 62}Z" fill="${P.roof || P.pole}"/>`; if (P.windows) s += `<g fill="${P.windows}"><rect x="${x + 16}" y="${f(y - 46)}" width="26" height="22"/><rect x="${x + 54}" y="${f(y - 46)}" width="26" height="22"/><rect x="${x + 92}" y="${f(y - 46)}" width="18" height="22"/></g>`; }
  // trees
  let td = ''; for (const [x, h, w] of [[36, 300, 120], [118, 380, 150], [214, 250, 104], [300, 190, 86], [640, 150, 70], [2330, 210, 96], [2420, 300, 130], [2516, 240, 110]]) td += cedar(x, hillY(x) + 8, h, w, R);
  s += `<path d="${td}" fill="${P.tree}"/>`;
  s += `<path d="${hd}" fill="url(#hill)"/>`;
  if (P.edge) { let ed = ''; for (let x = -10; x <= W + 10; x += 7) ed += (ed ? 'L' : 'M') + x + ' ' + f(hillY(x) - 9 * g2(x * 0.19) + 2); s += `<path d="${ed}" fill="none" stroke="${P.edge}" stroke-width="4" opacity="${P.edgeA}"/>`; }
  { let d = ''; for (let i = 0; i < 260; i++) { const x = R() * W, y = hillY(x), hh = 10 + R() * 24, lean = (R() - 0.5) * 14; d += `M${f(x - 2.5)} ${f(y + 4)}L${f(x + lean)} ${f(y - hh)}L${f(x + 2.5)} ${f(y + 4)}Z`; } s += `<path d="${d}" fill="${P.grass}"/>`; }
  if (P.flowers) { let d = ''; for (let i = 0; i < 90; i++) { const x = R() * W, y = hillY(x) + 14 + R() * 150; d += `M${f(x)} ${f(y)}h.01`; } s += `<path d="${d}" stroke="${P.flowers}" stroke-width="5" stroke-linecap="round" opacity=".85" fill="none"/>`; }
  return s + '</svg>';
}

const base = {
  starColor: '#FFFFFF', starDepth: 0.72, lampCore: '#FFF3CF', lampGlow: '#FFD27A',
  bands: [[620, 842, 520, 16], [1500, 874, 640, 13], [2240, 806, 430, 18], [1080, 762, 330, 11], [300, 716, 260, 9]],
};
const scenes = {
  twilight: { ...base, seed: 11,
    sky: [[0, '#131949'], [0.24, '#2A2A72'], [0.47, '#5F3F8F'], [0.65, '#B0548E'], [0.8, '#EC8072'], [0.92, '#FBB87C'], [1, '#FFE2AF']],
    sea: [[0, '#F7B588'], [0.16, '#D0718C'], [0.48, '#5F3D88'], [1, '#221E57']],
    sun: { x: 2085, y: 926, r: 58, core: '#FFF8E4', gr: 860, glow: [[0, '#FFE9B8', 0.95], [0.25, '#FFBE7C', 0.5], [1, '#FF9E7E', 0]] },
    stars: 1, sparkles: [[690, 150, 13], [1620, 96, 10], [2290, 250, 9]], comet: [1380, 150, 1612, 246],
    moon: { x: 280, y: 236, r: 44, cut: 1.42, rot: 38, color: '#FFF6E2', halo: 0.34 },
    cirrus: '#F9A9B7', cirrusA: 0.48, cirrusN: 9, underToSun: true,
    clouds: [
      { seed: 5, x: 2500, base: 950, w: 540, h: 540, lean: 50, narrow: 0.6, rim: 15, body: ['#463F8C', '#B3619B'], under: '#FFAA82' },
      { seed: 8, x: 1500, base: 700, w: 520, h: 150, narrow: 0.5, rim: 11, body: ['#5A4A97', '#C56A98'], under: '#FFA583' },
      { seed: 13, x: 520, base: 560, w: 440, h: 130, narrow: 0.55, rim: 10, body: ['#4C4490', '#A85E9C'], under: '#FF9C8A' },
      { seed: 21, x: 1960, base: 470, w: 300, h: 96, narrow: 0.5, rim: 8, body: ['#4A428F', '#9E5A9C'], under: '#F9958F' },
    ],
    band: ['#4B3D86', '#FF9D78'], far: [['#C77A9A', 0.6], ['#8B5495', 1], ['#46327A', 1], ['#A05E98', 0.9]], haze: '#FFD9A8', hazeA: 0.5,
    glint: '#FFEBC4', glintA: 0.85, ripple: '#FFD0B0', rippleA: 0.22, lights: '#FFD885', lightsN: 70,
    hill: [[0, '#1A1A48'], [1, '#0B0C26']], grass: '#1A1A48', tree: '#111236', pole: '#0D0E2A', lamp: true, windows: '#FFD27A', edge: '#C9709A', edgeA: 0.5 },
  noon: { ...base, seed: 23,
    sky: [[0, '#0B4FC2'], [0.3, '#1F74DC'], [0.62, '#58A8EE'], [0.86, '#A9D8F8'], [1, '#E2F4FF']],
    sea: [[0, '#8FCBEF'], [0.12, '#2E88D8'], [0.5, '#1560B8'], [1, '#0C3F8C']],
    sun: { x: 2085, y: -260, r: 0, core: '#fff', gr: 1100, glow: [[0, '#FFFFFF', 0.55], [0.4, '#FFFFFF', 0.16], [1, '#FFFFFF', 0]] },
    stars: 0, cirrus: '#FFFFFF', cirrusA: 0.5, cirrusN: 9, underToSun: false,
    clouds: [
      { seed: 5, x: 2440, base: 950, w: 640, h: 660, lean: 40, narrow: 0.6, rim: 30, body: ['#FFFFFF', '#C4D6EE'], under: '#8FB0DA' },
      { seed: 8, x: 1480, base: 700, w: 560, h: 170, narrow: 0.5, rim: 20, body: ['#FFFFFF', '#CCDCF1'], under: '#95B5DD' },
      { seed: 13, x: 430, base: 520, w: 520, h: 190, narrow: 0.55, rim: 21, body: ['#FFFFFF', '#C8D9F0'], under: '#92B2DB' },
      { seed: 21, x: 1960, base: 420, w: 300, h: 100, narrow: 0.5, rim: 14, body: ['#FFFFFF', '#D0DFF3'], under: '#98B8DF' },
    ],
    bands: [[620, 880, 480, 12], [1500, 896, 600, 10], [1080, 850, 300, 9]],
    band: ['#FFFFFF', '#B9D2EE'], far: [['#8DB6DE', 0.75], ['#5F93C8', 1], ['#2F7A5E', 1], ['#7FACD8', 0.9]], haze: '#FFFFFF', hazeA: 0.5,
    glint: '#FFFFFF', glintA: 0, ripple: '#FFFFFF', rippleA: 0.42, lights: '', lightsN: 0,
    hill: [[0, '#3E9B55'], [1, '#17603A']], grass: '#4FB061', tree: '#1F6B45', pole: '#27323F', lamp: false, windows: '#3B4A5C', wall: '#F6EFE2', roof: '#B4523C', flowers: '#FFF3B0', edge: '#8FD68C', edgeA: 0.6 },
  night: { ...base, seed: 37, starDepth: 0.9,
    sky: [[0, '#050818'], [0.3, '#0B1238'], [0.62, '#16255E'], [0.86, '#28408A'], [1, '#4660A8']],
    sea: [[0, '#3A529A'], [0.14, '#1C2C6A'], [0.5, '#0E1740'], [1, '#070B22']],
    sun: { x: 2085, y: 300, r: 0, core: '#fff', gr: 620, glow: [[0, '#DCE8FF', 0.32], [0.3, '#B9CCFF', 0.12], [1, '#B9CCFF', 0]] },
    stars: 2.4, milky: true, sparkles: [[690, 150, 14], [1320, 250, 10], [1820, 110, 12], [420, 420, 9]], comet: [1180, 120, 1400, 214],
    moon: { x: 2085, y: 300, r: 58, color: '#F4F7FF', halo: 0.5 },
    cirrus: '#9FB4EA', cirrusA: 0.22, cirrusN: 8, underToSun: true,
    clouds: [
      { seed: 5, x: 2440, base: 950, w: 560, h: 300, lean: 30, narrow: 0.6, rim: 7, body: ['#1B2A66', '#0F1A48'], under: '#6F88D0' },
      { seed: 8, x: 1500, base: 720, w: 520, h: 130, narrow: 0.5, rim: 6, body: ['#1A2860', '#111C4C'], under: '#667EC6' },
      { seed: 13, x: 520, base: 600, w: 440, h: 120, narrow: 0.55, rim: 5, body: ['#172457', '#0F1A46'], under: '#5F77BE' },
    ],
    band: ['#14205A', '#5A72BA'], far: [['#263A7C', 0.8], ['#17245C', 1], ['#0C1438', 1], ['#1D2D6A', 0.9]], haze: '#7C96DC', hazeA: 0.3,
    glint: '#E6EEFF', glintA: 0.7, ripple: '#AFC2F2', rippleA: 0.16, lights: '#FFD885', lightsN: 110,
    hill: [[0, '#0A0E2A'], [1, '#04060F']], grass: '#0A0E2A', tree: '#070A20', pole: '#04060F', lamp: true, windows: '#FFD27A', edge: '#3A4F9A', edgeA: 0.55 },
};
fs.mkdirSync(out, { recursive: true });
for (const [name, P] of Object.entries(scenes)) { const svg = scene(P); fs.writeFileSync(path.join(out, name + '.svg'), svg); console.log(name, Math.round(svg.length / 1024) + ' KB'); }
