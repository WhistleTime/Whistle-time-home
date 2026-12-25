// Piezas sin estilo que comparten las propuestas navideñas: logo, textos reales del producto y motor de scroll.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
// Dos modos. Completo: las escenas avanzan con el scroll. Suave (RM): el que toca si el teléfono pide reducir movimiento;
// los dibujos siguen vivos y responden al dedo, pero sin zoom ni desplazamientos grandes. La persona puede cambiarlo y se recuerda.
const PIDE_SUAVE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MOV = (() => { const u = (/[?&]mov=(todo|suave)/.exec(location.search) || [])[1]; try { return u || localStorage.getItem('wt-mov'); } catch (e) { return u; } })();
const RM = MOV === 'suave' || (PIDE_SUAVE && MOV !== 'todo');
function cambiaMov(m) { let ok = false; try { localStorage.setItem('wt-mov', m); ok = true; } catch (e) {} if (ok && !/[?&]mov=/.test(location.search)) { scrollTo(0, 0); location.reload(); } else location.search = '?mov=' + m; }
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t, tramo = (p, a, b) => cl((p - a) / (b - a));
const E = { sale: t => 1 - Math.pow(1 - t, 4), entra: t => t * t * t, ambos: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, reb: t => 1 + 2.9 * Math.pow(t - 1, 3) + 1.9 * Math.pow(t - 1, 2) };
document.body.classList.add(RM ? 'rm' : 'mov');
const WA = 'https://wa.me/523331018527?text=' + encodeURIComponent('Hola, quiero una demo de Whistle Time para mi liga.');

/* Logo: siempre los mismos trazos. Solo cambia el color de cada gajo. */
function logo(o = {}) {
  const L = WT_LOGO, c = o.gajos || [];
  const b = L.balon.map((p, k) => `<path class="g" d="${p[1]}" fill="${c[k] || 'currentColor'}"${p[0] < 1 && !c[k] ? ` opacity="${p[0]}"` : ''}/>`).join('');
  const t = o.bola ? '' : `<g class="let" fill="currentColor">${L.letras.map(d => `<path class="l" d="${d}"/>`).join('')}</g>`;
  return `<svg class="wt" viewBox="${o.bola ? '0 0 143 132' : '0 0 704 132'}" role="img" aria-label="Whistle Time" fill-rule="evenodd"><g class="bal">${b}</g>${t}</svg>`;
}
/* El mismo logo para dibujarlo en un lienzo: d.x, d.y, ancho */
function logoLienzo(x, px, py, w, o = {}) {
  const k = w / (o.bola ? 143 : 704), L = WT_LOGO; x.save(); x.translate(px, py); x.scale(k, k);
  L.balon.forEach((p, i) => { x.globalAlpha = o.gajos ? 1 : p[0]; x.fillStyle = (o.gajos && o.gajos[i]) || o.c || '#fff'; x.fill(new Path2D(p[1]), 'evenodd'); });
  x.globalAlpha = 1; x.fillStyle = o.c || '#fff'; if (!o.bola) L.letras.forEach(d => x.fill(new Path2D(d), 'evenodd')); x.restore();
}

/* Lo que Whistle Time hace hoy */
const FAQ = [
  ['¿El árbitro necesita internet en la cancha?', 'No. El acta se captura completa sin señal y se guarda en el teléfono. En cuanto hay conexión, se envía sola.'],
  ['¿Quién carga equipos, jugadores y calendario?', 'Nosotros. Nos mandas tu información en Excel, con fotos si las tienes, y dejamos la liga lista. Tú solo revisas.'],
  ['¿Qué pasa si un acta trae un error?', 'El presidente la rechaza con un motivo, el árbitro la corrige y la reenvía. Nada se borra: queda quién la cambió, cuándo y por qué.'],
  ['¿Qué teléfonos sirven?', 'Android y iPhone. Está pensada para teléfonos modestos y para que la batería aguante una jornada completa.'],
  ['¿Y si me quiero ir?', 'Te vas cuando quieras y te entregamos tus datos en Excel: equipos, jugadores, resultados y actas.']
];
const PROMESAS = ['Precio congelado mientras sigas con nosotros.', 'Cargamos equipos, jugadores, fotos y calendario por ti.', 'Te vas cuando quieras, con tus datos en Excel.'];
const TABLA = [['Atlético Comal', 15, '#C4262E'], ['Dragones de la Barranca', 14, '#0F8A5F'], ['Real Papalote', 13, '#C2185B'], ['Maquinitas FC', 12, '#E0A800'], ['Deportivo Relámpago', 7, '#2456B8']];
const dudasHTML = () => FAQ.map((f, i) => `<details${i ? '' : ' open'}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('');
const calcHTML = () => `<div class="calc"><label for="c-eq"><span>¿Cuántos equipos tiene tu liga?</span><b data-eq>12</b></label><input id="c-eq" type="range" min="4" max="30" value="12"><p><span data-pa></span> partidos a ida y vuelta</p><p class="tot"><span data-to></span> la temporada completa</p></div>`;
const pieHTML = () => `<footer class="pie"><a href="#inicio" class="lgp" aria-label="Whistle Time, inicio">${logo()}</a><p>App para ligas de fútbol amateur. Hecha en México.</p><a href="/privacidad/">Aviso de privacidad</a><a href="tel:+523331018527">33 3101 8527</a>${RM || PIDE_SUAVE ? `<button type="button" class="bmov" data-mov="${RM ? 'todo' : 'suave'}">${RM ? 'Encender todas las animaciones' : 'Bajar el movimiento'}</button>` : ''}</footer>`;
const cta = (t, c = '') => `<a class="btn ${c}" target="_blank" rel="noopener" href="${WA}">${t}</a>`;

/* Motor: escena(el, (p, t) => …) recibe el avance 0 a 1 con inercia */
const ESC = [];
function escena(el, fn, o = {}) { ESC.push({ el, fn, s: -1, k: o.k || 8, paso: o.paso }); }
let _t = 0;
function _cuadro(t) {
  const dt = Math.min(.05, (t - _t) / 1000), vh = innerHeight; _t = t;
  for (const e of ESC) {
    const r = e.el.getBoundingClientRect(); if (e.s >= 0 && (r.bottom < -vh * .3 || r.top > vh * 1.3)) continue;
    const p = e.paso ? cl((vh - r.top) / (vh + r.height)) : cl(-r.top / Math.max(1, r.height - vh));
    e.s = e.s < 0 || RM ? p : e.s + (p - e.s) * (1 - Math.exp(-dt * e.k)); e.fn(e.s, t, dt);
  }
  requestAnimationFrame(_cuadro);
}
function arranca() {
  const io = new IntersectionObserver(x => x.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ya'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -5% 0px' });
  $$('.r').forEach(e => io.observe(e));
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href'), d = $(h); scrollTo({ top: h === '#inicio' || !d ? 0 : d.getBoundingClientRect().top + scrollY, behavior: RM ? 'auto' : 'smooth' }); });
  const c = $('.calc'); if (c) { const i = $('input', c), f = () => { const n = +i.value, p = n * (n - 1); $('[data-eq]', c).textContent = n; $('[data-pa]', c).textContent = p.toLocaleString('es-MX'); $('[data-to]', c).textContent = '$' + Math.round(p * 34.8).toLocaleString('es-MX'); i.style.setProperty('--v', (n - 4) / 26 * 100 + '%'); }; i.oninput = f; f(); }
  requestAnimationFrame(_cuadro);
}
