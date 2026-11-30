// Comprueba la navegación sin recarga de la documentación: node scripts/nav-test.mjs [baseUrl]
// - un marcador en window sobrevive al cambiar de página (no hubo recarga completa)
// - el árbol persistente es el mismo nodo y su indicador se mueve a la página nueva
// - aria-current, título y anuncio para lectores de pantalla se actualizan
// - atrás / adelante del navegador también navegan sin recargar
// - el idioma elegido en una página de docs se conserva al navegar, con atrás/adelante y al recargar
// - la primera visita es en tema claro aunque el sistema esté en oscuro
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:4321';
const b = await chromium.launch();
// El sistema pide oscuro: la primera visita debe ser clara igualmente.
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
const errs = [];
pg.on('pageerror', (e) => errs.push(String(e)));
pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
let ok = true;
const check = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) ok = false; };

await pg.goto(base + '/docs/instalar/', { waitUntil: 'networkidle' });
await pg.evaluate(() => { window.__marker = 'vivo'; window.__side = document.querySelector('.docs-side'); });
const state = () => pg.evaluate(() => {
  const side = document.querySelector('.docs-side');
  const marker = side?.querySelector('[data-mk-branch-marker]');
  const active = side?.querySelector('[data-mk-branch-list] [aria-current="page"]');
  return {
    marker: window.__marker,
    sameSide: window.__side === side,
    markerTop: marker ? Math.round(marker.getBoundingClientRect().top) : null,
    active: active?.innerText?.trim() ?? null,
    title: document.title,
    h1: document.querySelector('h1')?.innerText?.trim(),
    h2: [...document.querySelectorAll('.prose h2')].find((h) => h.offsetParent !== null)?.innerText?.trim() ?? null,
    group: [...document.querySelectorAll('.docs-side *')].filter((e) => e.offsetParent !== null && e.children.length === 0 && /^(Empezar|Get started)$/.test(e.textContent.trim())).map((e) => e.textContent.trim())[0] ?? null,
    lang: document.documentElement.getAttribute('data-sl-lang'),
    crumb: document.querySelector('[data-mk-crumb-current]')?.innerText?.trim() ?? null,
    sideLinks: [...document.querySelectorAll('.docs-side a')].filter((a) => a.offsetParent !== null).length,
    htmlLang: document.documentElement.lang,
    announcer: document.querySelector('.astro-route-announcer')?.textContent ?? null,
    navCurrent: document.querySelector('.nav-links [aria-current="page"]')?.innerText?.trim() ?? null,
    mode: document.documentElement.getAttribute('data-mk-mode'),
  };
});
const s0 = await state();
check(s0.mode === 'light', `primera visita en claro aunque el sistema esté en oscuro (${s0.mode})`);
check(s0.active === 'Instalar', `árbol activo al cargar: ${s0.active}`);
check(s0.sideLinks === 5 && s0.crumb === 'Instalar', `un solo árbol visible (${s0.sideLinks} enlaces) y migas «${s0.crumb}»`);

// Clic en el árbol persistente: Configuración (otro grupo, más abajo)
await pg.click('.docs-side [data-mk-branch-list] a[href="/docs/configuracion/"]');
await pg.waitForURL('**/docs/configuracion/');
await pg.waitForTimeout(150);
const mid = await state();
await pg.waitForTimeout(900);
const s1 = await state();
check(s1.marker === 'vivo', 'sin recarga completa (el marcador de window sigue)');
check(s1.sameSide, 'el árbol de la documentación es el mismo nodo (transition:persist)');
check(s1.active === 'Configuración', `rama activa actualizada: ${s1.active}`);
check(s0.markerTop !== null && s1.markerTop !== null && s1.markerTop !== s0.markerTop, `el indicador se movió (${s0.markerTop} → ${s1.markerTop}, a mitad ${mid.markerTop})`);
check(/Configuración/.test(s1.title) && s1.h1 === 'Configuración', `título y h1: ${s1.h1}`);
check(!!s1.announcer && /Configuración/.test(s1.announcer), `anuncio para lectores de pantalla: «${s1.announcer}»`);
check(s1.navCurrent === 'Documentación', 'la cabecera marca Documentación');

// Pager: siguiente/anterior también por el router
await pg.click('.docs-pager a[rel="prev"]');
await pg.waitForURL('**/docs/atajos/');
await pg.waitForTimeout(800);
const s2 = await state();
check(s2.marker === 'vivo' && s2.active === 'Atajos', `pager sin recarga: ${s2.active}`);

// Atrás y adelante
await pg.goBack();
await pg.waitForURL('**/docs/configuracion/');
await pg.waitForTimeout(800);
const s3 = await state();
check(s3.marker === 'vivo' && s3.active === 'Configuración', `atrás: ${s3.active}, sin recarga`);
await pg.goForward();
await pg.waitForURL('**/docs/atajos/');
await pg.waitForTimeout(800);
const s4 = await state();
check(s4.marker === 'vivo' && s4.active === 'Atajos', `adelante: ${s4.active}, sin recarga`);

// Idioma en la documentación: cambiar a inglés, navegar, atrás/adelante y recargar
await pg.click('.docs-side [data-mk-branch-list] a[href="/docs/instalar/"]');
await pg.waitForURL('**/docs/instalar/');
await pg.waitForTimeout(600);
await pg.click('.site-header [data-lang-btn="en"]');
await pg.waitForTimeout(400);
const e0 = await state();
check(e0.lang === 'en' && e0.htmlLang === 'en', `idioma inglés aplicado (${e0.lang}/${e0.htmlLang})`);
check(e0.h1 === 'Install' && e0.active === 'Install' && e0.group === 'Get started', `docs en inglés: h1 «${e0.h1}», árbol «${e0.active}», grupo «${e0.group}»`);
check(e0.crumb === 'Install' && e0.sideLinks === 5, `migas y árbol en inglés sin duplicados: «${e0.crumb}», ${e0.sideLinks} enlaces`);
check(e0.h2 === 'With the installer' && /Selachi documentation/.test(e0.title), `contenido y título en inglés: «${e0.h2}», «${e0.title}»`);
await pg.click('.docs-side [data-mk-branch-list] a[href="/docs/configuracion/"]');
await pg.waitForURL('**/docs/configuracion/');
await pg.waitForTimeout(800);
const e1 = await state();
check(e1.marker === 'vivo' && e1.lang === 'en' && e1.h1 === 'Configuration' && e1.active === 'Configuration', `navegando sigue en inglés: ${e1.h1} / ${e1.active}, sin recarga`);
check(e1.crumb === 'Configuration', `migas de la página nueva en inglés: «${e1.crumb}»`);
check(e1.h2 === 'Appearance' && /^Configuration/.test(e1.title), `contenido y título de la página nueva en inglés: «${e1.h2}», «${e1.title}»`);
await pg.goBack();
await pg.waitForURL('**/docs/instalar/');
await pg.waitForTimeout(800);
const e2 = await state();
check(e2.lang === 'en' && e2.h1 === 'Install' && e2.h2 === 'With the installer', `atrás: sigue en inglés (${e2.h1})`);
await pg.goForward();
await pg.waitForURL('**/docs/configuracion/');
await pg.waitForTimeout(800);
const e3 = await state();
check(e3.lang === 'en' && e3.h1 === 'Configuration', `adelante: sigue en inglés (${e3.h1})`);
// Recarga: el idioma está en <html> antes del primer pintado (sin parpadeo del español)
await pg.reload({ waitUntil: 'domcontentloaded' });
const early = await pg.evaluate(() => ({ lang: document.documentElement.getAttribute('data-sl-lang'), title: document.title, h1: document.querySelector('h1')?.innerText?.trim() }));
check(early.lang === 'en' && early.h1 === 'Configuration' && /^Configuration/.test(early.title), `al recargar, inglés desde el primer pintado (${early.h1}, «${early.title}»)`);
await pg.evaluate(() => { window.__marker = 'vivo'; window.__side = document.querySelector('.docs-side'); });
await pg.click('.site-header [data-lang-btn="es"]');
await pg.waitForTimeout(400);
const e4 = await state();
check(e4.lang === 'es' && e4.h1 === 'Configuración' && e4.h2 === 'Apariencia' && /^Configuración/.test(e4.title), `vuelta al español: ${e4.h1}, «${e4.title}»`);
await pg.click('.docs-side [data-mk-branch-list] a[href="/docs/instalar/"]');
await pg.waitForURL('**/docs/instalar/');
await pg.waitForTimeout(600);

// Tema elegido a mano se conserva al navegar
await pg.click('[data-theme-switch]');
await pg.waitForTimeout(300);
const chosen = await pg.evaluate(() => document.documentElement.getAttribute('data-mk-mode'));
await pg.click('.docs-side [data-mk-branch-list] a[href="/docs/atajos/"]');
await pg.waitForURL('**/docs/atajos/');
await pg.waitForTimeout(600);
const s5 = await state();
check(s5.mode === chosen, `el tema se conserva al navegar (${chosen})`);

// Hacia la home y vuelta: el código y los listeners no se duplican
await pg.click('.site-header a.brand');
await pg.waitForURL(base + '/');
await pg.waitForTimeout(800);
const codeBlocks = await pg.evaluate(() => document.querySelectorAll('.mk-code-block[data-mk-ready]').length);
check((await state()).marker === 'vivo', `home sin recarga (bloques de código montados: ${codeBlocks})`);
const stats = await pg.evaluate(() => document.querySelectorAll('[data-mk-stat-value]').length);
check(stats === 3, `tres stat-card montadas una sola vez (${stats})`);

check(errs.length === 0, 'sin errores en consola' + (errs.length ? ': ' + errs.join(' | ') : ''));
await b.close();
process.exit(ok ? 0 : 1);
