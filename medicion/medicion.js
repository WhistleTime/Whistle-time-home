// Medición de visitas de la landing: sin cookies, sin grabar la pantalla y sin leer el formulario.
// Interruptor general: con TOKEN vacío no se carga ni se envía nada.
{
const TOKEN = 'phc_w5G4tXmsWUdBVvp52EncLPxuPYv9uKzJRPQbbd2dwuD6'; // Project token (phc_…) del proyecto de PostHog. Es público por diseño: solo permite enviar eventos.
const SITIO = 'whistletime.com.mx', EVENTOS = ['$pageview', '$pageleave', 'pedir_demo', 'formulario_completo', 'whatsapp_formulario', 'llamar'];
const noQuiere = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
if (TOKEN && location.hostname === SITIO && !noQuiere) {
  let ph = null; const cola = [];
  const manda = (n, p) => { p = { sitio: 'landing', edicion: 'navidad', ...p }; if (ph) ph.capture(n, p); else if (cola.length < 20) cola.push([n, p]); };
  // Direcciones: se quedan el origen y la ruta; de los parámetros, solo las etiquetas de campaña (utm_…).
  const limpia = v => { try { const u = new URL(v), q = new URLSearchParams([...u.searchParams].filter(([k]) => /^utm_(source|medium|campaign|content|term)$/.test(k))).toString(); return u.origin + (u.hostname === SITIO ? u.pathname + (q ? '?' + q : '') : ''); } catch { return v; } };
  const filtra = e => { if (!e || !EVENTOS.includes(e.event)) return null; for (const k of Object.keys(e.properties)) if (/(url|referrer)$/.test(k) && typeof e.properties[k] === 'string') e.properties[k] = limpia(e.properties[k]); return e; };

  const lugar = a => a.closest('[data-t1]') ? 'portada' : a.closest('[data-t2]') ? 'pinata_rota' : a.closest('#contacto') ? 'contacto' : 'otro';
  document.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href'); if (a.closest('#ok')) manda('whatsapp_formulario'); else if (h.startsWith('https://wa.me/')) manda('pedir_demo', { lugar: lugar(a) }); else if (h.startsWith('tel:')) manda('llamar'); }, true);
  // Solo se cuenta que quedó completo; nada de lo que la persona escribió.
  const f = document.getElementById('f'), ok = document.getElementById('ok'); if (f && ok) f.addEventListener('submit', () => setTimeout(() => { if (ok.querySelector('a') && !document.getElementById('er').textContent) manda('formulario_completo'); }));

  const carga = () => import('./posthog.js').then(({ default: p }) => p.init(TOKEN, {
    api_host: 'https://us.i.posthog.com', cookieless_mode: 'always', person_profiles: 'never', autocapture: false, rageclick: false, capture_pageview: true, capture_pageleave: true,
    capture_heatmaps: false, capture_dead_clicks: false, capture_performance: false, capture_exceptions: false, disable_session_recording: true, disable_surveys: true, advanced_disable_flags: true,
    disable_external_dependency_loading: true, mask_personal_data_properties: true, before_send: filtra,
    loaded(p) { p.register({ sitio: 'landing', edicion: 'navidad' }); ph = p; cola.splice(0).forEach(([n, q]) => p.capture(n, q)); }
  })).catch(() => {}); // si falla o la bloquean, la página sigue igual
  const espera = () => setTimeout(carga, 1200); if (document.readyState === 'complete') espera(); else addEventListener('load', espera);
}
}
