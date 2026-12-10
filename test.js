// node test.js: detector de cruces correcto, cada nivel muestreado tiene solución (su disposición de origen) y el bot gana
// moviendo con movePoint (la misma función que usa la interfaz) dentro de los límites.
const E = require('./engine.js');
let fails = 0, worst = 0, worstAt = '';
const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };

// 1) detector: casos a mano
const X = (p, q, r, s) => E.crosses(p, q, r, s);
chk(X([0, 0], [10, 10], [0, 10], [10, 0]), 'X se cruza');
chk(!X([0, 0], [10, 0], [0, 5], [10, 5]), 'paralelas no se cruzan');
chk(!X([0, 0], [4, 4], [6, 6], [10, 10]), 'colineales separadas');
chk(!X([0, 0], [10, 0], [12, -5], [12, 5]), 'no llegan');
chk(!X([0, 0], [10, 0], [5, 1], [5, 9]), 'T sin tocar');
{ const st = { edges: [[0, 1], [2, 3]], maxLen: [0, 0], zones: [], pos: [[0, 0], [10, 0], [5, 0.5], [5, 9]] };
  chk(E.problems(st).n === 1, 'ovillo encima de un hilo cuenta'); st.pos[2] = [5, 4]; chk(E.problems(st).n === 0, 'ovillo lejos no cuenta');
  st.edges = [[0, 1], [0, 2]]; st.pos = [[0, 0], [10, 0], [6, 0]]; chk(E.problems(st).n === 1, 'hilos que comparten ovillo y se solapan');
  st.pos = [[0, 0], [10, 0], [0, 10]]; chk(E.problems(st).n === 0, 'hilos que comparten ovillo, en ángulo');
  st.maxLen = [5, 0]; chk(E.problems(st).long[0], 'goma estirada'); st.maxLen = [12, 0]; chk(!E.problems(st).long[0], 'goma corta');
  st.zones = [{ e: 1, x: 0, y: 5, r: 6 }]; chk(!E.problems(st).out[0], 'hilo de color dentro'); st.pos[2] = [0, 20]; chk(E.problems(st).out[0], 'hilo de color fuera') }
// 2) detector frente a otra forma de calcularlo (resolver p + t(q-p) = r + u(s-r))
{ const r = E.rng(9); let bad = 0;
  for (let k = 0; k < 20000; k++) { const P = Array.from({ length: 4 }, () => [Math.round(r() * 20), Math.round(r() * 20)]);
    const [p, q, a, b] = P, d = (q[0] - p[0]) * (b[1] - a[1]) - (q[1] - p[1]) * (b[0] - a[0]); let par = false;
    if (d) { const t = ((a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0])) / d, u = ((a[0] - p[0]) * (q[1] - p[1]) - (a[1] - p[1]) * (q[0] - p[0])) / d; par = t > 0 && t < 1 && u > 0 && u < 1 }
    if (par !== E.crosses(p, q, a, b)) bad++ }
  chk(!bad, `detector distinto en ${bad} casos`) }

// 3) niveles: origen sin problemas, inicio enredado, bot gana dentro de los límites, separación ≥ 44 px a 330 px de ancho
const PX = 330 / E.BW, seen = { pins: 0, zones: 0, elastic: 0, timer: 0, moveLimit: 0 };
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of [...Array.from({ length: 45 }, (_, i) => 1 + i * 7), ...Array.from({ length: 10 }, (_, w) => w * 30 + 30), 301, 450, 999]) {
    const t = Date.now(), st = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t, tag = `${mode} ${l}`;
    if (ms > worst) { worst = ms; worstAt = tag }
    chk(E.problems(st, st.home).n === 0, 'origen con problemas ' + tag);
    chk(E.problems(st).n > 0, 'empieza resuelto ' + tag);
    for (const P of [st.home, st.pos]) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++)
      if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) * PX < 44) { fails++; console.log('FALLO ovillos juntos', tag); i = j = 1e9 }
    chk(st.pos.every(p => p[0] >= E.MARGIN && p[0] <= E.BW - E.MARGIN && p[1] >= E.MARGIN && p[1] <= E.BH - E.MARGIN), 'fuera del tablero ' + tag);
    const s = E.clone(st), pinned = st.pos.filter((_, i) => st.pinned[i]).map(p => p.join());
    st.pinned.forEach((v, i) => v && chk(!E.movePoint(s, i, 50, 50), 'clavado se mueve ' + tag));
    let n = 0; for (const i of st.moving) { E.movePoint(s, i, ...st.home[i]); n++ }
    chk(E.won(s), 'el bot no gana ' + tag); chk(s.pos.filter((_, i) => st.pinned[i]).map(p => p.join()).join() === pinned.join(), 'clavados quietos ' + tag);
    chk(n === st.par && n <= st.starMoves, 'tres estrellas imposibles ' + tag);
    if (st.maxMoves) chk(n <= st.maxMoves, 'límite de movimientos ' + tag);
    // con pistas también se gana
    const h = E.clone(st); let k = 0; while (!E.won(h) && k++ < 60) if (E.hint(h) < 0) break; chk(E.won(h), 'las pistas no resuelven ' + tag);
    if (st.pinned.some(Boolean)) seen.pins++; if (st.zones.length) seen.zones++; if (st.maxLen.some(Boolean)) seen.elastic++; if (st.seconds) seen.timer++; if (st.maxMoves) seen.moveLimit++;
  }
chk(Object.values(seen).every(v => v > 0), 'alguna regla no aparece ' + JSON.stringify(seen));
// cada regla empieza justo en su mundo
for (const [m, w] of Object.entries(E.MECH_AT)) { const a = E.levelSpec(w * 30), b = E.levelSpec(w * 30 + 1);
  const on = p => ({ pins: p.pins > 0, dense: p.dens >= 1.75, zones: p.zones > 0, elastic: p.elastic > 0, timer: p.timer, moveLimit: p.moveLimit, big: p.n > E.levelSpec(w * 30 - 1).n + 1 })[m];
  chk(!on(a) && on(b) || m === 'big' && on(b), `regla ${m} en mundo ${w + 1}`) }
// el modo cambia la dificultad
chk(E.levelSpec(100, 'dificil').n > E.levelSpec(100, 'facil').n, 'difícil más grande');
for (let w = 0; w < 10; w++) { const p = E.levelSpec(w * 30 + 1); console.log(`mundo ${w + 1}: ${p.n} ovillos`, p.pins ? 'clavados' : '', p.dens >= 1.75 ? 'tupidos' : '', p.zones ? 'colores' : '', p.elastic ? 'gomas' : '', p.timer ? 'reloj' : '', p.moveLimit ? 'movimientos' : '') }
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
