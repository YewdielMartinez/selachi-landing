// Comprueba la navegación sin recarga de la documentación: node scripts/nav-test.mjs [baseUrl]
// - un marcador en window sobrevive al cambiar de página (no hubo recarga completa)
// - el árbol persistente es el mismo nodo y su indicador se mueve a la página nueva
// - aria-current, título y anuncio para lectores de pantalla se actualizan
// - atrás / adelante del navegador también navegan sin recargar
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:4321';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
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
    active: active?.textContent?.trim() ?? null,
    title: document.title,
    h1: document.querySelector('h1')?.textContent,
    announcer: document.querySelector('.astro-route-announcer')?.textContent ?? null,
    navCurrent: document.querySelector('.nav-links [aria-current="page"]')?.textContent?.trim() ?? null,
    mode: document.documentElement.getAttribute('data-mk-mode'),
  };
});
const s0 = await state();
check(s0.active === 'Instalar', `árbol activo al cargar: ${s0.active}`);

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

// Tema elegido a mano se conserva al navegar
await pg.click('[data-theme-switch]');
await pg.waitForTimeout(300);
const chosen = await pg.evaluate(() => document.documentElement.getAttribute('data-mk-mode'));
await pg.click('.docs-side [data-mk-branch-list] a[href="/docs/instalar/"]');
await pg.waitForURL('**/docs/instalar/');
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
