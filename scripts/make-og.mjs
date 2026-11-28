// Genera public/og.png (1200x630) renderizando una página HTML con las fuentes del proyecto.
// Uso: node scripts/make-og.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const svg = readFileSync('src/assets/logo/shark.svg', 'utf8')
  .replace('width="1080" height="600"', 'width="560" height="311"')
  .replace(/<style>[\s\S]*?<\/style>/, '<style>.w{fill:#eceef2}.l{fill:#b8bbc2}.m{fill:#9fa2aa}.d{fill:#7a7d85}</style>');
// Fuentes incrustadas como data: URL (una página about:blank no puede leer file://).
const font = (f) => 'data:font/woff2;base64,' + readFileSync(resolve('node_modules/@fontsource-variable', f)).toString('base64');
const html = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:DM;src:url("${font('dm-sans/files/dm-sans-latin-opsz-normal.woff2')}");font-weight:100 1000}
@font-face{font-family:GM;src:url("${font('geist-mono/files/geist-mono-latin-wght-normal.woff2')}");font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#000;color:#fff;font-family:DM;display:flex;align-items:center;padding:0 80px;gap:40px;position:relative;overflow:hidden}
.t{flex:1}


h1{font-size:112px;font-weight:600;letter-spacing:-.035em;line-height:1;margin:0 0 24px}
p{font-size:34px;line-height:1.3;color:#a1a1a1;max-width:560px}
.s{width:560px}
.bar{position:absolute;left:0;right:0;bottom:0;height:8px;background:#005eeb}
</style><body><div class=t><h1>Selachi</h1><p>Terminal nativa para Windows, hecha para trabajar con agentes de IA.</p></div><div class=s>${svg}</div><div class=bar></div></body>`;
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
await pg.setContent(html);
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(300);
await pg.screenshot({ path: 'public/og.png' });
await b.close();
console.log('public/og.png');
