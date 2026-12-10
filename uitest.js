// node uitest.js: el juego completo (armazón + juego) en el simulador de página, arrastrando con el dedo de verdad
// (pointerdown/move/up en píxeles): ganar por todos los mundos, pista, perder por movimientos y por tiempo, diario, medallas.
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('ovillos'));
const st = () => H.GAME.dbg(), svg = () => H.$('board').firstChild;
// el simulador mide el tablero en 360×520 px: misma cuenta que fit()/toUnits() de game.js
const px = (x, y) => { const A = 520 / 360, w = Math.max(100, 140 / A), h = w * A, s = 360 / w; return { clientX: (x + (w - 100) / 2) * s, clientY: (y + (h - 140) / 2) * s } };
function dragTo(i, x, y, steps = 3) {
  const [x0, y0] = st().pos[i]; svg().dispatch('pointerdown', { pointerId: 1, ...px(x0 + .8, y0 - .6) }); // el dedo no cae justo en el centro
  for (let k = 1; k <= steps; k++) svg().dispatch('pointermove', { pointerId: 1, ...px(x0 + .8 + (x - x0) * k / steps, y0 - .6 + (y - y0) * k / steps) });
  svg().dispatch('pointerup', { pointerId: 1, ...px(x + .8, y - .6) });
}
// como la pista: primero los ovillos cuyo sitio está libre (si no, el dedo cogería el ovillo que tapa ese sitio)
const free = (s, i) => s.pos.every((q, j) => j === i || Math.hypot(q[0] - s.home[i][0], q[1] - s.home[i][1]) >= 9);
const solve = () => { for (let k = 0; k < 60 && !H.ended(); k++) { const s = st(), todo = s.moving.filter(i => Math.hypot(s.pos[i][0] - s.home[i][0], s.pos[i][1] - s.home[i][1]) >= .5);
  if (!todo.length) break; const i = todo.find(i => free(s, i)) ?? todo[0]; dragTo(i, ...s.home[i]) } };
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) {
  H.play(l); solve();
  chk(H.ended() && !/Sin|tiempo/.test(H.endTitle()), `ganar nivel ${l}: ${H.endTitle()}`);
}
chk(JSON.parse(H.store['ovillos.p.Ana.max']) === 351, 'max avanza');
chk(Object.values(JSON.parse(H.store['ovillos.p.Ana.stars'])).every(s => s === 3), 'la solución gana con tres estrellas');
// el arrastre en píxeles deja el ovillo justo donde va (aunque el dedo no lo coja por el centro)
H.play(2); { const i = st().moving[0]; dragTo(i, ...st().home[i]); chk(H.eval(`atHome(GAME.dbg(), ${i})`), 'arrastre exacto') }
// clavado: no se mueve aunque lo arrastres
H.play(40); { const i = st().pinned.indexOf(true), p = st().pos[i].join(); dragTo(i, 50, 50); chk(st().pos[i].join() === p, 'clavado quieto') }
// no se sale del tablero
H.play(5); dragTo(0, -50, 500); chk(st().pos[0][0] >= 6 && st().pos[0][1] <= 134, 'dentro del tablero');
// un toque sin mover no gasta movimiento; un toque en el vacío no hace nada
H.play(190); { const i = st().moving[0], m0 = H.$('meter').innerHTML, tapAt = (x, y) => { svg().dispatch('pointerdown', { pointerId: 1, ...px(x, y) }); svg().dispatch('pointerup', { pointerId: 1, ...px(x, y) }) };
  tapAt(...st().pos[i]); tapAt(-20, -20); chk(H.$('meter').innerHTML === m0 && !H.ended(), 'toque quieto no gasta') }
// pista: gasta una y coloca un ovillo en su sitio
H.play(5); { const before = +H.$('hints').textContent; H.click('bAction'); const s = st();
  chk(+H.$('hints').textContent === before - 1, 'pista gasta una'); chk(s.moving.some(i => H.eval(`atHome(GAME.dbg(), ${i})`)), 'pista coloca') }
// perder por movimientos (mundo 7): ir y venir con un ovillo
H.play(190); { const i = st().moving[0]; for (let k = 0; k < 200 && !H.ended(); k++) dragTo(i, k % 2 ? 20 : 80, 70) } chk(H.endTitle() === '¡Sin movimientos!', 'perder por movimientos: ' + H.endTitle());
// perder por tiempo (mundo 6)
H.play(160); H.tick(2000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// reto diario y medallas
H.play(10, true); solve(); chk(H.ended() && JSON.parse(H.store['ovillos.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['ovillos.p.Ana.medals']).includes('first'), 'medallas');
chk(!Object.keys(H.store).some(k => !(k.startsWith('ovillos.') || k === 'juegos.current')), 'solo claves ovillos.*');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
