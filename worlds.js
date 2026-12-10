// Historia de Ovillos Liados: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (debe existir en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const YARN = (c, r = 10) => `<circle r="${r}" fill="${c}"/><path d="M${-r * .8} ${-r * .3} Q0 ${-r * .9} ${r * .8} ${-r * .3} M${-r * .9} ${r * .2} Q0 ${-r * .4} ${r * .9} ${r * .2} M${-r * .6} ${r * .65} Q0 ${r * .15} ${r * .6} ${r * .65}" stroke="#fff" stroke-opacity=".55" stroke-width="${(r / 6).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
const NEEDLES = `<path d="M-12 12 L10 -12 M-6 14 L14 -8" stroke="#8B5A2B" stroke-width="2.5" stroke-linecap="round"/><circle cx="10" cy="-12" r="2.5" fill="var(--t2)"/><circle cx="14" cy="-8" r="2.5" fill="var(--t2)"/>`;
const BUTTON = c => `<circle r="9" fill="${c}"/><circle r="6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>${range(4, i => `<circle cx="${i % 2 ? 2 : -2}" cy="${i < 2 ? -2 : 2}" r="1.2" fill="#fff" opacity=".8"/>`)}`;
const PIN = `<path d="M0 14 V0" stroke="#868E96" stroke-width="2"/><circle cy="-4" r="6" fill="#FF6B6B"/><circle cx="-2" cy="-6" r="1.8" fill="#fff" opacity=".6"/>`;
const SOCK = c => `<path d="M-6 -14 h10 v14 q0 10 -10 10 h-6 a5 5 0 0 1 0 -10 h6z" fill="${c}"/><rect x="-6" y="-14" width="10" height="4" fill="#fff" opacity=".6"/>`;
const hills = (a, b) => `<path d="M0 118 Q100 84 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const thread = (pts, c, w = 2.5) => `<path d="M${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

const WORLD_DATA = [
  { name: 'La Mercería de la Abuela', c: '#F06595', theme: ['#F783AC', '#FFD43B', '#845EF7'], news: 'lo básico',
    intro: 'En la mercería de la abuela Remedios ha pasado algo: Zarpas, el gatito del barrio, ha jugado con todos los ovillos y los hilos se han liado. Borla, la ovejita de la tienda, te pide ayuda. Arrastra los ovillos hasta que ningún hilo se cruce con otro ni pase por encima de un ovillo. Los hilos liados se ven rojos y los libres, verdes.',
    mid: 'Los primeros ovillos vuelven a su cesta. La abuela se pone las gafas: «Así da gusto tejer». Borla bala de alegría.',
    outro: 'La tienda está en orden, pero un hilo sale por la puerta y se pierde en el patio de al lado…',
    scene: () => `<rect x="20" y="40" width="360" height="90" rx="6" fill="color-mix(in srgb, var(--t1) 35%, #fff)"/>` + range(3, i => `<rect x="${40 + i * 120}" y="54" width="90" height="6" fill="#8B5A2B"/>` + range(3, j => `<g transform="translate(${55 + i * 120 + j * 30} 46)">${YARN(['#FF8FAB', '#FFD43B', '#74C0FC', '#B197FC'][(i + j) % 4], 8)}</g>`)) + `<path d="M0 130 H400 V160 H0Z" fill="color-mix(in srgb, var(--t1) 50%, #8B5A2B)"/>`,
    decos: [YARN('#FF8FAB'), YARN('#74C0FC'), NEEDLES, BUTTON('#FFD43B')],
    landmark: ['La mercería', `<rect x="-18" y="-6" width="36" height="24" fill="#FFF3E0"/><path d="M-22 -4 L0 -20 L22 -4z" fill="var(--t1)"/><rect x="-4" y="6" width="8" height="12" fill="#8B5A2B"/><g transform="translate(-11 4) scale(.4)">${YARN('#845EF7')}</g>`] },
  { name: 'El Patio del Tendedero', c: '#51CF66', theme: ['#69DB7C', '#74C0FC', '#FFFFFF'], news: 'ovillos clavados',
    intro: 'En el patio, la ropa cuelga del tendedero. Algunos ovillos están clavados con una chincheta y no se pueden mover: coloca los demás a su alrededor.',
    mid: 'Una vecina recoge las sábanas: «Ese gato se llevó un calcetín y salió corriendo hacia el huerto».',
    outro: 'Huellas de patitas y un hilo verde atraviesan la valla del huerto.',
    tip: 'Los ovillos con chincheta no se mueven: ordena el resto alrededor.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + `<path d="M20 30 Q200 60 380 30" stroke="#fff" stroke-width="2" fill="none"/>` + range(5, i => `<g transform="translate(${60 + i * 70} ${40 + Math.sin(i / 4 * Math.PI) * 14})">${i % 2 ? SOCK(['#FF8FAB', '#FFD43B', '#74C0FC'][i % 3]) : `<rect x="-14" y="0" width="28" height="30" rx="3" fill="${['#fff', '#B197FC', '#FFA94D'][i % 3]}"/>`}<rect x="-2" y="-3" width="4" height="8" fill="#8B5A2B"/></g>`),
    decos: [PIN, SOCK('#FF8FAB'), YARN('#69DB7C'), `<rect x="-3" y="-10" width="6" height="20" rx="2" fill="#8B5A2B"/>`],
    landmark: ['El tendedero', `<path d="M-20 18 V-14 M20 18 V-14" stroke="#8B5A2B" stroke-width="3"/><path d="M-20 -12 Q0 -4 20 -12" stroke="#fff" stroke-width="1.5" fill="none"/><g transform="translate(0 -2) scale(.6)">${SOCK('var(--t2)')}</g>`] },
  { name: 'El Huerto de las Calabazas', c: '#FD7E14', theme: ['#FFA94D', '#51CF66', '#8B5A2B'], news: 'hilos tupidos',
    intro: 'Entre las calabazas los hilos se enredan como las enredaderas: cada ovillo tiene más hilos que antes. Mira bien antes de mover.',
    mid: 'Un espantapájaros con bufanda de lana te guiña un ojo: «El gatito estuvo aquí. Se llevó un ovillo naranja para jugar en la plaza».',
    outro: 'Al fondo suenan los pregones del mercado de la plaza.',
    tip: 'Más hilos por ovillo: coloca primero los que tienen más hilos.',
    scene: () => hills('color-mix(in srgb, var(--t2) 60%, #2b5d1b)', 'color-mix(in srgb, var(--t3) 70%, #3b2410)') + range(6, i => `<g transform="translate(${40 + i * 64} ${122 + (i % 2) * 8})"><ellipse rx="18" ry="13" fill="var(--t1)"/><path d="M-6 -12 v12 M6 -12 v12 M0 -13 v13" stroke="color-mix(in srgb, var(--t1) 70%, #000)" stroke-width="1.5"/><path d="M0 -13 q2 -8 6 -9" stroke="#2F9E44" stroke-width="3" fill="none"/></g>`),
    decos: [`<ellipse rx="12" ry="9" fill="var(--t1)"/><path d="M0 -9 q2 -6 5 -7" stroke="#2F9E44" stroke-width="2.5" fill="none"/>`, YARN('#FFA94D'), `<path d="M-10 6 q10 -24 20 0" stroke="#2F9E44" stroke-width="2.5" fill="none"/><circle cx="-6" cy="-4" r="3" fill="#51CF66"/>`, BUTTON('#8B5A2B')],
    landmark: ['El espantapájaros', `<path d="M0 18 V-10 M-14 -4 H14" stroke="#8B5A2B" stroke-width="3"/><circle cy="-14" r="7" fill="#FFE8CC"/><path d="M-9 -18 h18 l-4 -6 h-10z" fill="#8B5A2B"/><path d="M-6 -6 h12 v4 h-12z" fill="#FF6B6B"/>`] },
  { name: 'La Plaza del Mercado', c: '#4C8DFF', theme: ['#74C0FC', '#FFD43B', '#FF8787'], news: 'hilos de colores',
    intro: 'En el mercado cada puesto tiene su color. Cada hilo de color tiene que quedar entero dentro del círculo de su color, y sin cruzarse con ningún otro. Si se sale, se pone rojo.',
    mid: 'La frutera señala un toldo: «Un gatito se escondió ahí arriba con un ovillo. ¡Luego saltó al carro del circo!».',
    outro: 'El carro del circo sale de la plaza con el gatito encima. ¡A por él!',
    tip: 'Cada hilo de color va entero dentro del círculo de su color.',
    scene: () => `<path d="M0 130 H400 V160 H0Z" fill="color-mix(in srgb, var(--t1) 30%, #ADB5BD)"/>` + range(4, i => `<g transform="translate(${50 + i * 100} 70)"><rect x="-34" y="10" width="68" height="50" fill="#FFF3E0"/><path d="M-40 10 h80 l-8 -22 h-64z" fill="${['var(--t1)', 'var(--t2)', 'var(--t3)', '#B197FC'][i]}"/>${range(3, j => `<g transform="translate(${-18 + j * 18} 26)">${YARN(['#FF8787', '#FFD43B', '#74C0FC'][(i + j) % 3], 6)}</g>`)}</g>`),
    decos: [`<path d="M-14 4 h28 l-5 -14 h-18z" fill="var(--t1)"/><rect x="-12" y="4" width="24" height="10" fill="#FFF3E0"/>`, YARN('var(--t2)'), `<circle r="12" fill="none" stroke="var(--t3)" stroke-width="2" stroke-dasharray="3 2"/>`, BUTTON('#74C0FC')],
    landmark: ['La fuente', `<ellipse cy="14" rx="20" ry="5" fill="var(--t1)"/><rect x="-3" y="-10" width="6" height="24" fill="#ADB5BD"/><path d="M0 -10 q-10 -6 -14 6 M0 -10 q10 -6 14 6" stroke="#74C0FC" stroke-width="2.5" fill="none"/>`] },
  { name: 'El Circo de las Gomas', c: '#E8590C', theme: ['#FF8787', '#FFD43B', '#FFFFFF'], news: 'hilos elásticos',
    intro: 'En el circo hay hilos de goma (los de puntitos). Se estiran, pero no demasiado: si los alargas más de la cuenta se ponen rojos. Déjalos cortos.',
    mid: 'El payaso hace malabares con ovillos: «Ese gatito es un acróbata. Lo vi saltar a un tren».',
    outro: 'Un silbato suena a lo lejos: el tren de la tarde está a punto de salir.',
    tip: 'Los hilos de puntitos son gomas: no los estires demasiado.',
    scene: () => `<path d="M60 130 L200 20 L340 130Z" fill="#fff"/>` + range(6, i => `<path d="M${60 + i * 46.7} 130 L200 20 L${60 + (i + .5) * 46.7} 130Z" fill="var(--t1)"/>`) + `<circle cx="200" cy="18" r="5" fill="var(--t2)"/><path d="M0 130 H400 V160 H0Z" fill="color-mix(in srgb, var(--t2) 60%, #8B5A2B)"/>`,
    decos: [`<path d="M-12 0 h24" stroke="var(--t1)" stroke-width="3" stroke-dasharray=".1 4" stroke-linecap="round"/>`, YARN('#FF8787'), `<path d="M-10 10 L0 -12 L10 10z" fill="var(--t2)"/><circle cy="-12" r="3" fill="var(--t1)"/>`, BUTTON('#FFD43B')],
    landmark: ['La carpa', `<path d="M-22 18 L0 -18 L22 18z" fill="#fff"/><path d="M-11 18 L0 -18 L11 18z" fill="var(--t1)"/><path d="M0 -18 v-6 l8 3 l-8 3" fill="var(--t2)"/>`] },
  { name: 'La Estación del Tren', c: '#7950F2', theme: ['#9775FA', '#FFD43B', '#495057'], news: 'reloj',
    intro: 'El tren sale a su hora y no espera a nadie. Cada nivel tiene una cuenta atrás: desenreda los hilos antes de que llegue a cero.',
    mid: 'El revisor pica tu billete: «Un gatito con un ovillo bajó en la parada del puerto. Iba muy contento».',
    outro: 'El tren llega al puerto. Huele a mar y a redes recién tendidas.',
    tip: 'Hay cuenta atrás: termina antes de que llegue a cero.',
    scene: () => `<path d="M0 132 H400" stroke="#495057" stroke-width="4"/>` + range(14, i => `<rect x="${i * 30}" y="134" width="14" height="4" fill="#8B5A2B"/>`) + range(3, i => `<g transform="translate(${70 + i * 110} 100)"><rect x="-48" y="-30" width="96" height="40" rx="8" fill="${i ? 'var(--t1)' : 'var(--t3)'}"/>${range(3, j => `<rect x="${-38 + j * 28}" y="-22" width="18" height="14" rx="3" fill="#fff" opacity=".85"/>`)}<circle cx="-28" cy="12" r="8" fill="#343A40"/><circle cx="28" cy="12" r="8" fill="#343A40"/></g>`),
    decos: [`<circle r="12" fill="#fff" stroke="var(--t3)" stroke-width="2"/><path d="M0 0 V-8 M0 0 H6" stroke="var(--t3)" stroke-width="2" stroke-linecap="round"/>`, YARN('var(--t1)'), `<rect x="-10" y="-6" width="20" height="12" rx="2" fill="var(--t2)"/>`, BUTTON('#9775FA')],
    landmark: ['La estación', `<rect x="-18" y="-4" width="36" height="22" fill="#FFF3E0"/><path d="M-22 -4 L0 -16 L22 -4z" fill="var(--t1)"/><circle cy="4" r="5" fill="#fff" stroke="var(--t3)"/>`] },
  { name: 'El Puerto de las Redes', c: '#1098AD', theme: ['#3BC9DB', '#FFFFFF', '#FFA94D'], news: 'movimientos contados',
    intro: 'Los pescadores remiendan sus redes con mucho cuidado. Aquí los movimientos están contados (y el reloj sigue corriendo): si se acaban antes de desenredarlo todo, hay que repetir.',
    mid: 'Un viejo pescador sonríe: «El gatito se coló en un barco hacia la feria de otoño. Llevaba la cola llena de hilos».',
    outro: 'Una barca te deja en la orilla, junto a las luces de la feria.',
    tip: 'Movimientos contados: arriba ves cuántos te quedan. Tocar sin arrastrar no gasta.',
    scene: () => `<path d="M0 110 Q100 100 200 110 T400 110 V160 H0Z" fill="var(--t1)"/>` + range(3, i => `<g transform="translate(${80 + i * 120} 108)"><path d="M-30 0 h60 l-10 14 h-40z" fill="${['var(--t3)', '#fff', '#FF8787'][i]}"/><path d="M0 0 V-40 L22 -6z" fill="#fff"/></g>`) + `<path d="M0 40 L60 90 M30 40 L0 70 M0 55 L45 95" stroke="#fff" stroke-width="1.2" opacity=".7"/>`,
    decos: [`<path d="M-12 -12 L12 12 M12 -12 L-12 12 M0 -14 V14 M-14 0 H14" stroke="var(--t1)" stroke-width="1.5"/>`, YARN('var(--t3)'), `<path d="M-14 0 q7 -10 14 0 t14 0" stroke="var(--t1)" stroke-width="3" fill="none"/>`, BUTTON('#3BC9DB')],
    landmark: ['El faro', `<path d="M-8 18 L-5 -14 H5 L8 18z" fill="#fff"/><path d="M-7 4 H7 M-6 -6 H6" stroke="#FF6B6B" stroke-width="4"/><rect x="-6" y="-22" width="12" height="8" fill="var(--t3)"/>`] },
  { name: 'La Feria de Otoño', c: '#D9480F', theme: ['#FF922B', '#FFD43B', '#A0522D'], news: 'todo junto',
    intro: 'En la feria no hay reglas nuevas: vuelven todas a la vez (clavados, colores, gomas, reloj y movimientos contados) en enredos más grandes. ¡Sin prisa, pero sin pausa!',
    tip: 'Sin reglas nuevas: todas a la vez. Guarda la pista para cuando te atasques.',
    mid: 'Por fin ves a Zarpas en lo alto de la noria, enredado en su propio hilo. «¡Miau!», dice, un poco avergonzado.',
    outro: 'Rescatas a Zarpas. Te lleva, ronroneando, hasta un castillo lleno de tapices deshilachados.',
    scene: () => hills('var(--t3)', 'color-mix(in srgb, var(--t1) 60%, #5a2b0a)') + `<g transform="translate(200 62)"><circle r="44" fill="none" stroke="#fff" stroke-width="3"/>${range(8, i => `<path d="M0 0 L${(Math.cos(i * .785) * 44).toFixed(1)} ${(Math.sin(i * .785) * 44).toFixed(1)}" stroke="#fff" stroke-width="1.5"/><circle cx="${(Math.cos(i * .785) * 44).toFixed(1)}" cy="${(Math.sin(i * .785) * 44).toFixed(1)}" r="6" fill="${['var(--t1)', 'var(--t2)'][i % 2]}"/>`)}<path d="M0 0 L-20 60 M0 0 L20 60" stroke="#fff" stroke-width="3"/></g>`,
    decos: [`<path d="M0 -12 q10 6 0 14 q-10 -8 0 -14" fill="var(--t1)"/><path d="M0 2 V14" stroke="#8B5A2B" stroke-width="2"/>`, YARN('var(--t2)'), `<circle r="9" fill="var(--t1)"/><path d="M0 9 v10" stroke="#333"/>`, BUTTON('#A0522D')],
    landmark: ['La noria', `<circle r="14" fill="none" stroke="var(--t1)" stroke-width="2.5"/><path d="M-14 0 H14 M0 -14 V14" stroke="var(--t1)" stroke-width="1.5"/><path d="M0 0 L-8 18 M0 0 L8 18" stroke="var(--t3)" stroke-width="2.5"/>`] },
  { name: 'El Castillo de los Tapices', c: '#5F3DC4', theme: ['#9775FA', '#FFD43B', '#E9ECEF'], news: 'tableros grandes',
    intro: 'Los tapices del castillo son enormes: aquí hay cada vez más ovillos. Ve poco a poco, de fuera hacia dentro.',
    tip: 'Tableros grandes: ordena una zona y después pasa a la siguiente.',
    mid: 'La reina del castillo te enseña un tapiz a medio hacer: «Si lo desenredamos a tiempo, lo colgaremos en el gran festival».',
    outro: 'El último tapiz queda como nuevo. El pueblo entero prepara el festival de la lana.',
    scene: () => `<rect x="90" y="40" width="220" height="100" fill="var(--t3)"/>` + range(5, i => `<rect x="${90 + i * 48}" y="28" width="28" height="14" fill="var(--t3)"/>`) + range(3, i => `<rect x="${118 + i * 62}" y="58" width="40" height="56" fill="${['var(--t1)', 'var(--t2)', '#FF8787'][i]}"/><path d="M${118 + i * 62} 114 l5 6 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6 l5 -6" stroke="${['var(--t1)', 'var(--t2)', '#FF8787'][i]}" fill="none" stroke-width="2"/>`) + `<path d="M0 140 H400 V160 H0Z" fill="color-mix(in srgb, var(--t1) 40%, #495057)"/>`,
    decos: [`<rect x="-10" y="-14" width="20" height="26" fill="var(--t1)"/><path d="M-10 -14 h20" stroke="#8B5A2B" stroke-width="3"/>`, YARN('var(--t2)'), `<path d="M-10 6 L-10 -6 L-5 0 L0 -10 L5 0 L10 -6 L10 6z" fill="var(--t2)"/>`, BUTTON('#9775FA')],
    landmark: ['El castillo', `<rect x="-16" y="-6" width="32" height="24" fill="var(--t3)"/><path d="M-16 -6 v-6 h6 v6 M-3 -6 v-6 h6 v6 M10 -6 v-6 h6 v6" fill="var(--t3)" stroke="var(--t3)"/><rect x="-4" y="6" width="8" height="12" rx="4" fill="#8B5A2B"/>`] },
  { name: 'El Gran Festival de la Lana', c: '#E64980', theme: ['#FF8FAB', '#FFD43B', '#74C0FC'], news: 'el gran final',
    intro: 'Todo el pueblo se reúne para el gran festival. Los últimos ovillos son los más liados. ¡Ánimo, ya casi está!',
    mid: 'Borla se pone un gorrito de lana: «Cuando acabemos, tejeremos una bufanda larguísima para todos».',
    outro: 'El último hilo queda libre. La abuela teje una camita de lana para Zarpas, que ya no vuelve a enredar nada… casi nunca. ¡Fin de la historia!',
    scene: () => hills('var(--t1)', 'var(--t3)') + thread('10 40 Q100 70 200 40 T390 40', '#fff', 1.5) + range(9, i => `<path d="M${30 + i * 42} ${44 + Math.sin(i) * 8} l8 0 l-4 12z" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66'][i % 4]}"/>`),
    decos: [YARN('var(--t1)'), YARN('var(--t3)'), NEEDLES, BUTTON('#FFD43B')],
    landmark: ['El escenario', `<rect x="-22" y="4" width="44" height="14" fill="#8B5A2B"/><path d="M-22 4 V-16 H22 V4" fill="none" stroke="var(--t1)" stroke-width="4"/><g transform="translate(0 -6) scale(.5)">${YARN('var(--t2)')}</g>`] },
  { name: 'Ovillos sin Fin', c: '#F7B500', theme: ['#F7B500', '#845EF7', '#FFF3BF'],
    intro: 'Ya no queda ningún hilo liado… salvo para quien quiera más. Niveles sin fin con todas las reglas mezcladas.',
    scene: () => range(14, i => `<g transform="translate(${(i * 97) % 400} ${(i * 53) % 100 + 14})">${YARN(['#FF8FAB', '#FFD43B', '#74C0FC', '#69DB7C', '#B197FC'][i % 5], 4 + i % 4)}</g>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [YARN('#FF8FAB'), YARN('#74C0FC'), YARN('#69DB7C'), YARN('#FFD43B')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Borla: la ovejita (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g>` +
  range(9, i => `<circle cx="${(Math.cos(i * .7) * 15).toFixed(1)}" cy="${(Math.sin(i * .7) * 12 - 2).toFixed(1)}" r="9" fill="#FFF8F0" stroke="#E9D8C8" stroke-width="1.5"/>`) +
  `<circle cy="-2" r="13" fill="#FFF8F0"/><ellipse cy="4" rx="9" ry="11" fill="#5C4A42"/><ellipse cx="-11" cy="-2" rx="5" ry="2.6" fill="#5C4A42" transform="rotate(-25 -11 -2)"/><ellipse cx="11" cy="-2" rx="5" ry="2.6" fill="#5C4A42" transform="rotate(25 11 -2)"/>` +
  `<circle cx="-3.5" cy="2" r="2.2" fill="#fff"/><circle cx="3.5" cy="2" r="2.2" fill="#fff"/><circle cx="-3.5" cy="2.3" r="1.2" fill="#1B1F3B"/><circle cx="3.5" cy="2.3" r="1.2" fill="#1B1F3B"/><path d="M-2.5 9 q2.5 2.5 5 0" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
  `<g transform="translate(0 -14) scale(.45)">${YARN('#FF8FAB')}</g></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
