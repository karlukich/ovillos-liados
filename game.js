// Ovillos Liados: tablero, arrastre y dibujo. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const NS = 'http://www.w3.org/2000/svg', R = 4.4, HIT_PX = 24; // radio del ovillo (unidades) y radio de toque (≥ 44 px de diámetro)
let st, svgEl, lines = [], balls = [], rings = [], drag = null, moves = 0, hints = 0, usedHint = false, colors = [], pr = null, pr0 = 1, vb = null;
const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e };
// el tablero lógico (BW×BH) se centra en el espacio que haya; meet = misma escala en los dos ejes
function fit() { const b = svgEl.getBoundingClientRect(), A = (b.height / b.width) || 1.4, w = Math.max(BW, BH / A), h = w * A;
  vb = [-(w - BW) / 2, -(h - BH) / 2, w, h]; svgEl.setAttribute('viewBox', vb.join(' ')) }
function toUnits(cx, cy) { const b = svgEl.getBoundingClientRect(), s = Math.min(b.width / vb[2], b.height / vb[3]) || 1;
  return { x: vb[0] + (cx - b.left - (b.width - vb[2] * s) / 2) / s, y: vb[1] + (cy - b.top - (b.height - vb[3] * s) / 2) / s, s } }

function paint() {
  const P = st.pos; pr = problems(st);
  st.edges.forEach(([a, b], i) => { const l = lines[i];
    l.setAttribute('x1', P[a][0]); l.setAttribute('y1', P[a][1]); l.setAttribute('x2', P[b][0]); l.setAttribute('y2', P[b][1]);
    l.setAttribute('class', 'th' + (st.maxLen[i] ? ' el' : '') + (st.zones.some(z => z.e === i) ? ' zn' : '') + (pr.bad[i] ? ' bad' : pr.long[i] || pr.out[st.zones.findIndex(z => z.e === i)] ? ' long' : ' ok')) }); // rojo = algo falla en ese hilo
  rings.forEach((c, k) => c.setAttribute('class', 'zone' + (pr.out[k] ? ' out' : '')));
  P.forEach((p, i) => balls[i].setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`));
}
function zoneColor(k) { return colors[3 + k % 3] }
function hud() {
  S.hud({ progress: Math.max(0, 1 - pr.n / pr0), count: pr.n ? `${pr.n} ${pr.n === 1 ? 'nudo' : 'nudos'}` : '¡Libre!', badge: hints, actionOff: !hints || S.done,
    meter: st.maxMoves ? `<span aria-label="Movimientos restantes"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>${st.maxMoves - moves}</span>` : '',
    low: st.maxMoves && st.maxMoves - moves <= 2 });
}
function draw(el) {
  el.innerHTML = '<svg role="img" aria-label="Ovillos unidos por hilos"></svg>'; svgEl = el.firstChild; fit();
  const gz = mk('g', {}, svgEl), gl = mk('g', {}, svgEl), gb = mk('g', {}, svgEl);
  rings = st.zones.map((z, k) => mk('circle', { cx: z.x, cy: z.y, r: z.r, style: `--z:${zoneColor(k)}` }, gz));
  lines = st.edges.map((_, i) => { const zk = st.zones.findIndex(z => z.e === i); return mk('line', zk >= 0 ? { style: `--z:${zoneColor(zk)}` } : {}, gl) });
  balls = st.pos.map((_, i) => { const g = mk('g', { class: 'ball' + (st.pinned[i] ? ' pin' : '') }, gb);
    g.innerHTML = `<g class="in"><circle class="body" r="${R}"/><path class="swirl" d="M-3.4 -1.4Q0 -4.4 3.4 -1.4M-4 1Q0 -1.8 4 1M-2.8 3.2Q0 1 2.8 3.2"/>` +
      (st.pinned[i] ? '<path class="needle" d="M0 0V-6.5"/><circle class="head" cy="-7" r="1.9"/>' : '') + '</g>';
    return g });
  paint();
}
// ovillo más cercano al dedo dentro del radio de toque
function pickAt(x, y, s) { let best = -1, bd = Math.max(R + 1, HIT_PX / s);
  st.pos.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = i } }); return best }

function down(e) {
  if (S.done || drag || !st) return;
  const u = toUnits(e.clientX, e.clientY), i = pickAt(u.x, u.y, u.s); if (i < 0) return;
  if (st.pinned[i]) { S.sfx('bump'); S.buzz(25); S.tip('Ese ovillo está clavado: mueve los de alrededor.'); return }
  drag = { i, id: e.pointerId, dx: st.pos[i][0] - u.x, dy: st.pos[i][1] - u.y, x0: st.pos[i][0], y0: st.pos[i][1], cross0: pr.cross };
  try { svgEl.setPointerCapture(e.pointerId) } catch (_) {}
  balls[i].classList.add('drag'); S.sfx('pick'); S.buzz(6);
}
function move(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const u = toUnits(e.clientX, e.clientY); movePoint(st, drag.i, u.x + drag.dx, u.y + drag.dy); paint();
}
function up(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; balls[d.i].classList.remove('drag');
  if (Math.hypot(st.pos[d.i][0] - d.x0, st.pos[d.i][1] - d.y0) < 1) return; // un toque sin mover no gasta movimiento
  moves++; S.stat('drags'); if (d.cross0 > pr.cross) S.stat('fixed', d.cross0 - pr.cross); S.sfx(pr.cross < d.cross0 ? 'pop' : 'drop'); S.buzz(8);
  after();
}
function after() {
  hud();
  if (!pr.n) { S.sfx('clear'); const stars = (moves <= st.starMoves ? 3 : moves <= 2 * st.starMoves ? 2 : 1) - (usedHint ? 1 : 0);
    return S.end(true, { stars: Math.max(1, stars), sub: `${moves} ${moves === 1 ? 'movimiento' : 'movimientos'}.` + (stars < 3 ? ` Para tres estrellas: ${st.starMoves} o menos y sin pista.` : '') }) }
  if (st.maxMoves && moves >= st.maxMoves) S.end(false, { why: 'moves', title: '¡Sin movimientos!', sub: 'Antes de arrastrar, piensa dónde va cada ovillo. Si te atascas, usa la pista.' });
}
function useHint() {
  if (!hints || S.done || drag || !st) return;
  const i = hint(st); if (i < 0) return;
  hints--; usedHint = true; S.stat('hints'); S.sfx('spin'); paint();
  const g = balls[i]; g.classList.remove('glow'); void g.getBoundingClientRect(); g.classList.add('glow');
  S.tip('Ese ovillo ya está en su sitio.'); after();
}
function paintSkin() { if (!svgEl) return;
  ['ok', 'bad', 'wool'].forEach((k, i) => svgEl.style.setProperty('--' + k, colors[i]));
  rings.forEach((c, k) => c.setAttribute('style', `--z:${zoneColor(k)}`));
  st.zones.forEach((z, k) => lines[z.e].setAttribute('style', `--z:${zoneColor(k)}`)) }

return {
  key: 'ovillos', title: 'Ovillos Liados', logo: 'Ovillos<br>Liados', tagline: 'Desenreda la lana, hilo a hilo',
  worldLen: LEN_W, dailyLevel: 140, firstTip: 'Arrastra los ovillos hasta que ningún hilo se cruce con otro ni pase por encima de un ovillo.',
  modeInfo: { facil: '3 pistas', medio: '2 pistas', dificil: '1 pista' },
  actionLabel: 'Pista', actionIcon: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  stats: [{ key: 'drags', label: 'ovillos movidos' }, { key: 'fixed', label: 'cruces deshechos' }, { key: 'hints', label: 'pistas usadas' }],
  medals: [
    { id: 'm500', name: 'Manos de seda', desc: 'Mueve 500 ovillos', ok: s => s.drags >= 500 },
    { id: 'm5k', name: 'Tejedora incansable', desc: 'Mueve 5.000 ovillos', ok: s => s.drags >= 5000 },
    { id: 'f300', name: 'Deshacenudos', desc: 'Deshaz 300 cruces', ok: s => s.fixed >= 300 },
    { id: 'f3k', name: 'Maestra de la lana', desc: 'Deshaz 3.000 cruces', ok: s => s.fixed >= 3000 },
  ],
  // colores: [hilo libre, hilo liado, ovillo, zona 1, zona 2, zona 3]
  skins: [
    { id: 'lana', name: 'Lana', colors: ['#40C057', '#F03E3E', '#F783AC', '#4C8DFF', '#FAB005', '#845EF7'], need: null },
    { id: 'algodon', name: 'Algodón', colors: ['#8CD7A0', '#F08C8C', '#F3D9FA', '#8FB3F0', '#F7D774', '#C5A3F0'], need: { stars: 30 } },
    { id: 'neon', name: 'Neón', colors: ['#00D68F', '#FF2E63', '#FFB800', '#00C2E0', '#B026FF', '#FF7A00'], need: { stars: 100 } },
    { id: 'bosque', name: 'Bosque', colors: ['#5C940D', '#C92A2A', '#C08457', '#1971C2', '#E67700', '#862E9C'], need: { medal: 'd7' } },
    { id: 'caramelo', name: 'Caramelo', colors: ['#38D9A9', '#FF6B6B', '#FFA94D', '#748FFC', '#F783AC', '#FFD43B'], need: { medal: 'w5' } },
    { id: 'noche', name: 'Noche', colors: ['#20C997', '#FA5252', '#9775FA', '#3BC9DB', '#FCC419', '#E64980'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="-12 -12 24 24">${YARN(c, 10)}</svg>`,
  build(ctx) {
    st = makeLevel(ctx.level, ctx.mode, ctx.seed); moves = 0; usedHint = false; drag = null;
    hints = ctx.daily ? 2 : st.spec.hints; colors = S.skin().colors;
    draw(ctx.el); paintSkin(); pr0 = Math.max(1, pr.n); hud();
    svgEl.addEventListener('pointerdown', down); svgEl.addEventListener('pointermove', move);
    svgEl.addEventListener('pointerup', up); svgEl.addEventListener('pointercancel', up);
    return { seconds: st.seconds };
  },
  action: useHint, dbg: () => st,
  skin(k) { colors = k.colors; if (st && svgEl) paintSkin() },
  leave() { drag = null },
};
})();
