// Capturas de verificación: node scripts/shots.mjs [baseUrl]
// Home y una página de docs, a 1440 y 390 px, en tema claro y oscuro -> screenshots/
//   <página>-<ancho>-<tema>.png      página completa (el pie fijo se captura en su sitio)
//   <página>-<ancho>-<tema>-top.png  primera pantalla
//   home-1440-<tema>-end.png         final de la página con el pie estirado
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4321';
mkdirSync('screenshots', { recursive: true });
const pages = [['home', '/'], ['docs-agentes', '/docs/agentes-y-delegacion/']];
const sizes = [[1440, 900], [390, 844]];
const b = await chromium.launch();
for (const scheme of ['dark', 'light']) {
  for (const [w, h] of sizes) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1 });
    for (const [name, path] of pages) {
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      pg.on('pageerror', (e) => errs.push(String(e)));
      await pg.goto(base + path, { waitUntil: 'networkidle' });
      await pg.waitForTimeout(600);
      await pg.screenshot({ path: `screenshots/${name}-${w}-${scheme}-top.png` });
      // desplaza para disparar las entradas y las imágenes perezosas
      const total = await pg.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += 500) { await pg.evaluate((v) => window.scrollTo(0, v), y); await pg.waitForTimeout(110); }
      await pg.waitForTimeout(1200);
      if (name === 'home' && w === 1440) await pg.screenshot({ path: `screenshots/${name}-${w}-${scheme}-end.png` });
      const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      // página completa: el pie fijo pasa al flujo para que salga en la captura
      await pg.addStyleTag({ content: '.site-footer{position:relative!important;height:auto!important;translate:none!important}.footer-phantom{display:none!important}.site-footer [data-mk-footer-title]{transform:none!important}' });
      await pg.evaluate(() => window.scrollTo(0, 0));
      await pg.waitForTimeout(500);
      await pg.screenshot({ path: `screenshots/${name}-${w}-${scheme}.png`, fullPage: true });
      console.log(name, w, scheme, 'overflowX=' + overflow, errs.length ? 'ERRORS ' + errs.join(' | ') : 'ok');
      await pg.close();
    }
    await ctx.close();
  }
}
await b.close();
