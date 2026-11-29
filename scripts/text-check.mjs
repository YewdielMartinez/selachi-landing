// Comprueba que ningún texto visible se rompa letra a letra: node scripts/text-check.mjs [baseUrl]
// Falla si un elemento con texto propio mide menos de ~2 caracteres de ancho y ocupa más de 3 líneas.
// Recorre home y una página de docs a 1440, 1024, 768, 390 y 360 px, en claro y oscuro, y guarda la
// primera pantalla de cada combinación en screenshots/widths/.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4321';
const pages = [['home', '/'], ['docs', '/docs/agentes-y-delegacion/']];
const widths = [1440, 1024, 768, 390, 360];
mkdirSync('screenshots/widths', { recursive: true });

const b = await chromium.launch();
let failures = 0;
for (const scheme of ['dark', 'light']) {
  for (const w of widths) {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 600 ? 900 : 800 }, colorScheme: scheme });
    for (const [name, path] of pages) {
      const pg = await ctx.newPage();
      await pg.goto(base + path, { waitUntil: 'networkidle' });
      await pg.waitForTimeout(500);
      await pg.screenshot({ path: `screenshots/widths/${name}-${w}-${scheme}.png` });
      const total = await pg.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += 600) {
        await pg.evaluate((v) => window.scrollTo(0, v), y);
        await pg.waitForTimeout(40);
      }
      await pg.waitForTimeout(600);
      const bad = await pg.evaluate(() => {
        const out = [];
        // Bloques (no inline) con texto: se mide el texto con un Range, así cuentan también los
        // textos partidos en spans por letra (SlotText, SplitText…), aunque sean aria-hidden.
        for (const el of document.querySelectorAll('body *')) {
          if (el.closest('svg, canvas, script, style, .sr-only')) continue;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.display.startsWith('inline') || cs.display === 'contents') continue;
          if (cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
          const text = (el.textContent || '').trim();
          if (text.length < 4) continue;
          // Solo el bloque más interno: si un hijo de bloque contiene todo el texto, se mide el hijo.
          const blockKids = [...el.children].filter((c) => !getComputedStyle(c).display.startsWith('inline'));
          if (blockKids.some((c) => (c.textContent || '').trim().length >= 4)) continue;
          const range = document.createRange();
          range.selectNodeContents(el);
          const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
          if (!rects.length) continue;
          const left = Math.min(...rects.map((r) => r.left));
          const right = Math.max(...rects.map((r) => r.right));
          const tops = new Set(rects.map((r) => Math.round(r.top / 2)));
          const fs = parseFloat(cs.fontSize) || 16;
          if (right - left < fs * 1.2 && tops.size > 3) out.push(`${el.tagName.toLowerCase()}.${el.className} w=${Math.round(right - left)} lines=${tops.size} «${text.slice(0, 40)}»`);
        }
        return out;
      });
      const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const status = bad.length || overflow > 0 ? 'FAIL' : 'ok';
      if (status === 'FAIL') failures++;
      console.log(`${status.padEnd(4)} ${name} ${w} ${scheme} overflowX=${overflow}${bad.length ? '\n     ' + bad.join('\n     ') : ''}`);
      await pg.close();
    }
    await ctx.close();
  }
}
await b.close();
process.exit(failures ? 1 : 0);
