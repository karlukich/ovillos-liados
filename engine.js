// Motor de Ovillos Liados: reglas, detector de cruces y generador, sin DOM (se prueba con node test.js).
// Estado: tablero BW×BH, home = posición buena de cada ovillo, pos = posición actual, edges = [[a, b]] hilos,
// pinned = ovillos clavados, zones = [{ e, x, y, r }] hilo de color y su círculo, maxLen = largo máximo de cada hilo (0 = normal).
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const BW = 100, BH = 140, MARGIN = 6, ON_EDGE = 2.5, CLEAR = 6.5, MIN_SEP = 14;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
// dos hilos se cruzan si cada uno deja los extremos del otro a lados opuestos (los que comparten ovillo no se comprueban aquí)
const crosses = (p, q, r, s) => orient(p, q, r) * orient(p, q, s) < 0 && orient(r, s, p) * orient(r, s, q) < 0;
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
// todo lo que impide ganar: cruces, ovillos encima de un hilo ajeno, gomas demasiado estiradas y hilos de color fuera de su círculo
function problems(st, P = st.pos) {
  const E = st.edges, bad = E.map(() => 0); let cross = 0, n = 0;
  for (let i = 0; i < E.length; i++) { const [a, b] = E[i];
    for (let j = i + 1; j < E.length; j++) { const [c, d] = E[j];
      if (a === c || a === d || b === c || b === d || !crosses(P[a], P[b], P[c], P[d])) continue;
      bad[i]++; bad[j]++; cross++ }
    for (let k = 0; k < P.length; k++) if (k !== a && k !== b && segDist(P[k], P[a], P[b]) < ON_EDGE) { bad[i]++; n++ } }
  const long = E.map(([a, b], i) => !!st.maxLen[i] && dist(P[a], P[b]) > st.maxLen[i]);
  const out = st.zones.map(z => st.edges[z.e].some(k => dist(P[k], [z.x, z.y]) > z.r));
  n += cross + long.filter(Boolean).length + out.filter(Boolean).length;
  return { bad, long, out, cross, n };
}
const won = st => problems(st).n === 0;
// la única forma de mover un ovillo (interfaz, pista y bot): no se sale del tablero y los clavados no se mueven
function movePoint(st, i, x, y) {
  if (st.pinned[i]) return false;
  st.pos[i] = [Math.max(MARGIN, Math.min(BW - MARGIN, x)), Math.max(MARGIN, Math.min(BH - MARGIN, y))];
  return true;
}
const atHome = (st, i) => dist(st.pos[i], st.home[i]) < .5;
// pista: lleva a su sitio el ovillo descolocado que más problemas quita (evitando dejarlo encima de otro ovillo)
function hint(st) {
  let best = -1, bestN = Infinity;
  st.pos.forEach((p, i) => { if (st.pinned[i] || atHome(st, i)) return;
    const P = st.pos.slice(); P[i] = st.home[i]; const n = problems(st, P).n + (st.pos.some((q, k) => k !== i && dist(q, st.home[i]) < 9) ? 1000 : 0); if (n < bestN) { bestN = n; best = i } });
  if (best >= 0) movePoint(st, best, ...st.home[best]);
  return best;
}
const clone = st => ({ ...st, pos: st.pos.map(p => p.slice()) });

function scatter(r, count, taken, minD = MIN_SEP) {
  const out = []; let tries = 0;
  while (out.length < count) {
    if (++tries > 4000) { tries = 0; minD *= .97 } // shortcut: si no caben, se juntan un poco; test.js vigila la separación mínima
    const p = [MARGIN + 2 + r() * (BW - 2 * MARGIN - 4), MARGIN + 2 + r() * (BH - 2 * MARGIN - 4)];
    if (taken.every(q => dist(p, q) >= minD) && out.every(q => dist(p, q) >= minD)) out.push(p);
  }
  return out;
}
function connected(n, edges) {
  const adj = Array.from({ length: n }, () => []); edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a) });
  const seen = new Set([0]), q = [0]; while (q.length) for (const v of adj[q.pop()]) if (!seen.has(v)) { seen.add(v); q.push(v) }
  return seen.size === n;
}
// grafo plano: hilos del más corto al más largo, solo si no cruzan otro ni pasan cerca de un ovillo; luego se quitan algunos
function graph(p, r) {
  for (let t = 0; ; t++) {
    const pts = scatter(r, p.n, []), maxL = 2.8 * Math.sqrt(BW * BH / p.n), cand = [], edges = [];
    for (let i = 0; i < p.n; i++) for (let j = i + 1; j < p.n; j++) { const L = dist(pts[i], pts[j]); if (L <= maxL) cand.push([i, j, L * (.85 + .3 * r())]) }
    cand.sort((x, y) => x[2] - y[2]);
    for (const [i, j] of cand)
      if (edges.every(([a, b]) => a === i || a === j || b === i || b === j || !crosses(pts[i], pts[j], pts[a], pts[b])) &&
          pts.every((q, k) => k === i || k === j || segDist(q, pts[i], pts[j]) >= CLEAR)) edges.push([i, j]);
    const deg = pts.map((_, i) => edges.filter(e => e.includes(i)).length);
    if ((deg.some(d => d < 2) || !connected(p.n, edges)) && t < 40) continue;
    // la densidad varía un poco en cada nivel para que la forma del enredo no se repita
    const target = Math.round(p.n * (p.dens + (r() - .5) * .5)), order = edges.map((_, k) => k), gone = new Set();
    for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [order[k], order[j]] = [order[j], order[k]] }
    for (const k of order) {
      if (edges.length - gone.size <= target) break; const [a, b] = edges[k];
      if (deg[a] > 2 && deg[b] > 2 && connected(p.n, edges.filter((_, m) => m !== k && !gone.has(m)))) { gone.add(k); deg[a]--; deg[b]-- }
    }
    return { pts, edges: edges.filter((_, k) => !gone.has(k)) };
  }
}
// p: { n, dens, pins, zones, elastic }
function generate(p, seed) {
  const r = rng(seed * 31 + 7), { pts, edges } = graph(p, r), n = pts.length;
  const st = { home: pts, edges, pinned: pts.map(() => false), zones: [], maxLen: edges.map(() => 0) };
  const pick = arr => arr.splice(Math.floor(r() * arr.length), 1)[0], idx = Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < p.pins; k++) st.pinned[pick(idx)] = true;
  const free = edges.map((_, i) => i).filter(i => !edges[i].some(k => st.pinned[k]));
  while (st.zones.length < p.zones && free.length) { const e = pick(free), [a, b] = edges[e], x = (pts[a][0] + pts[b][0]) / 2, y = (pts[a][1] + pts[b][1]) / 2,
    rad = Math.max(15, dist(pts[a], pts[b]) / 2 + 7);
    if (st.zones.every(z => Math.hypot(z.x - x, z.y - y) > z.r + rad)) st.zones.push({ e, x, y, r: rad }) }
  const plain = edges.map((_, i) => i).filter(i => !st.zones.some(z => z.e === i));
  for (let k = 0; k < p.elastic && plain.length; k++) { const e = pick(plain); st.maxLen[e] = dist(pts[edges[e][0]], pts[edges[e][1]]) * 1.3 + 6 }
  // desordenar: los clavados se quedan; el resto, la primera mezcla con bastantes cruces (o la más enredada de 8)
  const moving = pts.map((_, i) => i).filter(i => !st.pinned[i]);
  let best = null;
  for (let t = 0; !best || best.pr.n === 0 || (t < 8 && best.pr.cross < Math.max(2, edges.length / 4)); t++) {
    const sp = scatter(r, moving.length, pts.filter((_, i) => st.pinned[i])), P = pts.map(q => q.slice());
    moving.forEach((i, k) => P[i] = sp[k]); const pr = problems(st, P);
    if (!best || pr.cross > best.pr.cross) best = { P, pr };
  }
  st.pos = best.P; st.moving = moving;
  return st;
}

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija pistas y márgenes.
const LEN_W = 30;
const MECH_AT = { pins: 1, dense: 2, zones: 3, elastic: 4, timer: 5, moveLimit: 6, big: 8 };
const MODE_TUNE = { facil: { off: 0, hints: 3, slack: .8, sec: 9, par: 1.3 }, medio: { off: 20, hints: 2, slack: .5, sec: 7, par: 1.15 }, dificil: { off: 45, hints: 1, slack: .3, sec: 5.5, par: 1 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / LEN_W), boss = (l - 1) % LEN_W === LEN_W - 1, d = l + M.off, has = m => w >= MECH_AT[m];
  const n = Math.min(has('big') ? 26 : 21, 5 + Math.floor((d + (l % 2) * 9) / 18) + (boss ? 3 : 0) + (has('big') ? Math.min(4, 2 + Math.floor((l - 241) / 10)) : 0)); // los tableros grandes crecen poco a poco
  return { n, dens: (has('dense') ? 1.75 : 1.35) + Math.min(.25, d / 1200), pins: has('pins') ? 1 + Math.floor(n / 10) : 0,
    zones: has('zones') ? Math.min(3, 1 + Math.floor(n / 10)) : 0, elastic: has('elastic') ? 1 + Math.floor(n / 9) : 0,
    timer: has('timer'), moveLimit: has('moveLimit'), hints: M.hints, slack: M.slack, sec: M.sec, parK: M.par, world: w, boss };
}
function makeLevel(l, mode, seed) {
  const p = levelSpec(l, mode), st = generate(p, seed), par = st.moving.length; // el bot mueve cada ovillo suelto una vez
  st.spec = p; st.par = par; st.starMoves = Math.ceil(par * p.parK);
  st.maxMoves = p.moveLimit ? Math.ceil(par * (1 + p.slack)) + 2 : 0; st.seconds = p.timer ? Math.ceil(par * p.sec) + 20 : 0;
  return st;
}
if (typeof module !== 'undefined') module.exports = { rng, BW, BH, MARGIN, ON_EDGE, MIN_SEP, crosses, segDist, problems, won, movePoint, hint, atHome, clone, generate, levelSpec, makeLevel, LEN_W, MECH_AT, MODE_TUNE };
