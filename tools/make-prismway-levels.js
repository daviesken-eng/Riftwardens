// Builds the 60 Prismway puzzles and writes them into prismway/index.html.
//   node tools/make-prismway-levels.js          build and write
//   node tools/make-prismway-levels.js --check  only check the puzzles already there
// It uses the game's own light-tracing code, so every puzzle is proven solvable by the rules the player sees.
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '../prismway/index.html'), html = fs.readFileSync(FILE, 'utf8');
const Engine = new Function(html.match(/const Engine = [\s\S]*?\n\}\)\(\);/)[0] + '; return Engine;')();
const LIMIT = 13;

let seed = 20261229;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const int = n => Math.floor(rnd() * n), pick = a => a[int(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Per world: board size, pieces on the light's path, crystals, distractions, and the fewest taps wanted, from first puzzle to last.
const lerp = (a, b, k) => Math.round(a + (b - a) * k);
const WORLDS = [
  k => ({ w: lerp(5, 6, k), h: lerp(5, 8, k), mirrors: lerp(2, 7, k), gems: lerp(1, 4, k), decoys: lerp(0, 4, k), walls: lerp(1, 6, k), taps: lerp(1, 5, k) }),
  k => ({ w: 6, h: lerp(6, 8, k), mirrors: lerp(2, 5, k), splitters: lerp(1, 3, k), gems: lerp(2, 5, k), decoys: lerp(0, 3, k), walls: lerp(2, 6, k), taps: lerp(2, 5, k) }),
  k => ({ w: 6, h: lerp(6, 8, k), mirrors: lerp(2, 6, k), prisms: 1, splitters: k > 0.6 ? 1 : 0, gems: lerp(3, 5, k), decoys: lerp(0, 3, k), walls: lerp(2, 5, k), taps: lerp(2, 6, k) }),
  k => ({ w: lerp(6, 7, k), h: lerp(7, 9, k), mirrors: lerp(3, 6, k), splitters: k > 0.3 ? 1 : 0, warps: lerp(1, 2, k), gems: lerp(2, 5, k), decoys: lerp(1, 3, k), walls: lerp(3, 7, k), taps: lerp(3, 6, k) }),
  k => ({ w: 7, h: lerp(8, 9, k), mirrors: lerp(4, 6, k), splitters: lerp(1, 2, k), prisms: k > 0.75 ? 2 : 1, warps: lerp(1, 2, k), fixed: lerp(0, 2, k), gems: lerp(4, 6, k), decoys: lerp(1, 2, k), walls: lerp(3, 7, k), taps: lerp(4, 7, k) }),
];

// Which tiles the light crosses, and in which colors.
function lightOn(rows) {
  const B = Engine.parse(rows), paths = [], on = new Map(); Engine.trace(B, Engine.start(B), paths);
  paths.forEach(s => { for (let i = 0; i + 3 < s.pts.length; i += 2) { let [x, y, X, Y] = s.pts.slice(i, i + 4); const n = Math.round(Math.max(Math.abs(X - x), Math.abs(Y - y)) * 2); for (let k = 0; k <= n; k++) { const px = x + (X - x) * k / n, py = y + (Y - y) * k / n; if (Number.isInteger(px) && Number.isInteger(py)) { const q = py * B.w + px; if (!on.has(q)) on.set(q, new Set()); on.get(q).add(s.c); } } } });
  return on;
}
function attempt(o) {
  const { w, h } = o, g = Array.from({ length: h }, () => Array(w).fill('.')), rows = () => g.map(r => r.join('')), at = i => g[Math.floor(i / w)][i % w], set = (i, c) => { g[Math.floor(i / w)][i % w] = c; };
  const side = int(4), pos = side % 2 ? int(w) : int(h); set([pos * w, pos, pos * w + w - 1, (h - 1) * w + pos][side], '>v<^'[side]);
  // Put each piece on the light as it currently runs, so every one of them bends the real path.
  const queue = shuffle([...Array(o.mirrors).fill('m'), ...Array(o.splitters | 0).fill('s'), ...Array(o.prisms | 0).fill('p'), ...Array(o.fixed | 0).fill('F'), ...Array(o.warps | 0).fill('W')]);
  if (o.prisms) { const i = queue.indexOf('p'); queue.splice(i, 1); queue.splice(1 + int(2), 0, 'p'); }
  let gate = 1;
  for (const kind of queue) {
    const on = lightOn(rows()), free = [...on.keys()].filter(i => at(i) === '.' && (kind !== 'p' || on.get(i).has(0))); if (!free.length) return null;
    const i = pick(free);
    if (kind === 'W') { const other = shuffle([...Array(w * h).keys()].filter(j => at(j) === '.' && !on.has(j) && Math.abs(j % w - i % w) + Math.abs(Math.floor(j / w) - Math.floor(i / w)) > 2))[0]; if (other == null) return null; set(i, String(gate)); set(other, String(gate++)); }
    else set(i, kind === 'm' ? pick('mn') : kind === 's' ? pick('sS') : kind === 'p' ? pick('pP') : pick('Ff'));
  }
  // Crystals go on lit tiles; colored light gets a crystal of its color.
  const spots = shuffle([...lightOn(rows())].filter(([i]) => at(i) === '.')); let colored = new Set();
  const place = ([i, cs]) => { const c = pick([...cs]); set(i, c === 0 || (o.prisms && rnd() < 0.12) || !o.prisms ? 'w' : 'wryb'[c]); if (c) colored.add(c); };
  if (o.prisms) for (const c of [1, 2, 3]) { const k = spots.findIndex(([, cs]) => cs.has(c) && cs.size === 1); if (k >= 0) { set(spots[k][0], 'wryb'[c]); colored.add(c); spots.splice(k, 1); } }
  if (o.prisms && colored.size < 3) return null;
  const have = () => rows().join('').replace(/[^wryb]/g, '').length; while (have() < o.gems && spots.length) place(spots.pop()); if (have() < o.gems) return null;
  // Every piece on the path has to matter: turning any one of them must put a crystal out.
  const goalBoard = Engine.parse(rows()), goal = Engine.start(goalBoard), all = Engine.all(goalBoard); if (Engine.trace(goalBoard, goal) !== all) return null;
  let idle = 0; goalBoard.turn.forEach((_, k) => { if (Engine.trace(goalBoard, goal ^ 1 << k) === all) idle++; }); if (idle > (o.prisms || o.splitters ? 1 : 0)) return null;
  // Distractions and walls stay off the solved light.
  const dark = shuffle([...Array(w * h).keys()].filter(i => at(i) === '.' && !lightOn(rows()).has(i))); for (let k = 0; k < o.decoys && dark.length; k++) set(dark.pop(), rnd() < 0.8 || !o.splitters ? pick('mn') : pick('sS')); for (let k = 0; k < o.walls && dark.length; k++) set(dark.pop(), '#');
  const B = Engine.parse(rows()); if (B.turn.length > LIMIT) return null; const sols = Engine.solutions(B), used = B.turn.length - o.decoys;
  if (sols.length > 1 << o.decoys + 1) return null;
  // Start as far from any solution as asked, with few crystals already lit.
  let best = null; for (let k = 0; k < 60; k++) { const s = int(1 << B.turn.length), taps = Engine.closest(sols, s).taps, lit = Engine.bits(Engine.trace(B, s)); if (taps < o.taps || taps > o.taps + 1 || lit > o.gems / 2) continue; const score = -lit; if (!best || score > best.score) best = { s, score, taps }; }
  if (!best) return null;
  B.turn.forEach((i, k) => { const c = at(i), v = best.s >> k & 1; set(i, 'mn'.includes(c) ? 'mn'[v] : 'sS'.includes(c) ? 'sS'[v] : 'pP'[v]); });
  // Tidy, spread-out boards score higher; so do ones with few accidental solutions.
  const cells = [...rows().join('')], xs = new Set(), ys = new Set(); cells.forEach((c, i) => { if (!'.#'.includes(c)) { xs.add(i % w); ys.add(Math.floor(i / w)); } });
  return { rows: rows(), taps: best.taps, used, score: xs.size / w + ys.size / h - Math.log2(sols.length / (1 << o.decoys) + 1) * 0.3 + rnd() * 0.05 };
}
function check(levels) {
  const bad = [], seen = new Set();
  levels.forEach((l, k) => { const B = Engine.parse(l.split('/')), s = Engine.solutions(B), taps = s.length ? Engine.closest(s, Engine.start(B)).taps : 0; if (!s.length || !taps || B.turn.length > LIMIT || seen.has(l)) bad.push(k + 1); seen.add(l); if (k % 12 === 0) process.stdout.write(`\nworld ${k / 12 + 1}: `); process.stdout.write(`${taps}/${B.turn.length}(${s.length}) `); });
  console.log(`\n${levels.length} puzzles, taps needed/turnable pieces(solutions). Broken or repeated: ${bad.length ? bad.join(', ') : 'none'}`); if (bad.length) process.exitCode = 1;
}
if (process.argv.includes('--check')) check(JSON.parse(html.match(/const LEVELS = (\[[\s\S]*?\]);\n\/\* LEVELS-END/)[1]));
else {
  const levels = [];
  WORLDS.forEach((make, wi) => { for (let n = 0; n < 12; n++) { const o = make(n / 11); let best = null, found = 0; const t0 = Date.now(); for (let k = 0; k < 400000 && found < 25 && Date.now() - t0 < 1500; k++) { const a = attempt(o); if (a) { found++; if (!best || a.score > best.score) best = a; } } if (!best) throw new Error(`No puzzle found for world ${wi + 1}, puzzle ${n + 1}`); levels.push(best.rows.join('/')); } });
  fs.writeFileSync(FILE, html.replace(/const LEVELS = \[[\s\S]*?\];\n\/\* LEVELS-END/, () => 'const LEVELS = [\n' + levels.map(l => '  ' + JSON.stringify(l)).join(',\n') + '\n];\n/* LEVELS-END')); check(levels);
}
