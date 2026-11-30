// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import GithubSlugger from 'github-slugger';
import { SITE_URL } from './src/lib/site-url.mjs';

/**
 * Envuelve cada <pre> de Markdown en `div.mk-code-block` (la raíz que espera el componente
 * `code-block` de motion-kit) y reserva la altura de su cabecera para que no haya salto de layout
 * cuando el script lo mejora. Sin JS queda un bloque de código normal y legible.
 */
function rehypeCodeBlocks() {
  /** @param {any} node */
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.map((/** @type {any} */ child) => {
      if (child.type === 'element' && child.tagName === 'pre') {
        const code = child.children?.find((/** @type {any} */ c) => c.type === 'element' && c.tagName === 'code');
        const cls = (code?.properties?.className ?? []).find((/** @type {string} */ c) => c.startsWith('language-'));
        const lang = cls ? cls.slice('language-'.length) : 'text';
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['mk-code-block'], 'data-lang': lang },
          children: [child],
        };
      }
      walk(child);
      return child;
    });
  };
  return (/** @type {any} */ tree) => walk(tree);
}

/**
 * Cada página de la documentación lleva su versión en español y en inglés en el mismo HTML (el idioma
 * se elige sin recargar). Para que los id de los títulos no choquen («Terminal», «Layouts»…), los de
 * la versión inglesa (src/content/docs-en) llevan el prefijo `en-`.
 */
function rehypeEnglishHeadingIds() {
  /** @param {any} node */
  const text = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(text).join(''));
  return (/** @type {any} */ tree, /** @type {any} */ file) => {
    const path = String(file?.path ?? file?.history?.[0] ?? '').replaceAll('\\', '/');
    if (!path.includes('/content/docs-en/')) return;
    const slugger = new GithubSlugger();
    /** @param {any} node */
    const walk = (node) => {
      if (node.type === 'element' && /^h[1-6]$/.test(node.tagName)) {
        node.properties = node.properties ?? {};
        if (!node.properties.id) node.properties.id = `en-${slugger.slug(text(node))}`;
      }
      (node.children ?? []).forEach(walk);
    };
    walk(tree);
  };
}

export default defineConfig({
  site: SITE_URL,
  redirects: { '/docs': '/docs/instalar/' },
  integrations: [react(), mdx(), sitemap()],
  markdown: {
    syntaxHighlight: false,
    processor: unified({ rehypePlugins: [rehypeCodeBlocks, rehypeEnglishHeadingIds] }),
  },
  image: { layout: 'constrained' },
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
