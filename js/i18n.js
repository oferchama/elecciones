/* La Moncloa: idioma (español / inglés)
 *
 * Se carga antes que todo lo demás. Elige el idioma así:
 *   1. ?lang=es o ?lang=en en el enlace (y se guarda)
 *   2. lo que el jugador eligió la última vez (localStorage)
 *   3. el idioma del navegador: español, catalán, gallego o euskera → español;
 *      cualquier otro → inglés
 * Cambiar de idioma recarga la página: todos los textos se leen al cargar.
 */
(function (G) {
  'use strict';
  const KEY = 'moncloa-lang';
  const SUPPORTED = ['es', 'en'];

  function detect() {
    const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es']).map((l) => String(l).toLowerCase());
    for (const l of list) {
      if (/^(es|ca|gl|eu)\b/.test(l)) return 'es';
      if (/^en\b/.test(l)) return 'en';
    }
    return 'en';
  }

  let lang = null;
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (SUPPORTED.includes(q)) { lang = q; localStorage.setItem(KEY, q); }
  } catch (e) { /* sin URL o sin almacenamiento */ }
  if (!lang) { try { const s = localStorage.getItem(KEY); if (SUPPORTED.includes(s)) lang = s; } catch (e) { /* nada */ } }
  if (!lang) lang = detect();

  const EN = lang === 'en';
  // L('texto en español', 'English text'): devuelve el del idioma activo
  const L = (es, en) => (EN && en != null ? en : es);

  // Números: «1.234,5» en español, «1,234.5» en inglés
  function num(x, d = 1, opts = {}) {
    const s = Math.abs(x).toFixed(d).split('.');
    const big = opts.group != null ? opts.group : s[0].length > 4;
    if (big) s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.');
    const neg = x < 0 && Number(Math.abs(x).toFixed(d)) !== 0;
    return (neg ? (opts.minus || '-') : '') + s.join(EN ? '.' : ',');
  }
  // «12,5 %» en español, «12.5%» en inglés
  const pctSign = EN ? '%' : ' %';

  function set(l) {
    if (!SUPPORTED.includes(l)) return;
    try { localStorage.setItem(KEY, l); } catch (e) { /* nada */ }
    const u = new URL(location.href);
    u.searchParams.delete('lang');
    // Si hay una partida en marcha, se reanuda tras recargar
    if (document.getElementById('app') && !document.getElementById('app').hidden) u.searchParams.set('continue', '');
    location.href = u.toString().replace(/continue=(&|$)/, 'continue$1');
  }

  document.documentElement.lang = lang;
  G.LANG = lang;
  G.L = L;
  G.I18N = { lang, L, num, pctSign, set, supported: SUPPORTED };
})(typeof window !== 'undefined' ? window : globalThis);
