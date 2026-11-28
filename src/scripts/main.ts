/**
 * Comportamiento global. Todo es mejora progresiva: sin JS la página se lee y se navega entera.
 *
 * Navegación: <ClientRouter /> de Astro cambia de página sin recargar. Este módulo se ejecuta una vez;
 * cada página se monta en `astro:page-load` y se desmonta en `astro:before-swap`. La cabecera, el menú
 * móvil y el árbol de la documentación llevan `transition:persist`: se montan una sola vez y entre páginas
 * solo se actualiza lo activo (así se ve moverse el indicador del branch-nav).
 *
 * Piezas de motion-kit: createStickyHeader, createGlassSwitch, createDrawer, createBranchNav,
 * createBreadcrumb, createDetails, createCodeBlock, createFadeContent, createGlowCard, createStatCard,
 * createStretchFooter, countTo y el tema (getTheme / setMode).
 */
import {
  countTo,
  createBranchNav,
  createBreadcrumb,
  createCodeBlock,
  createDetails,
  createDrawer,
  createFadeContent,
  createGlassSwitch,
  createGlowCard,
  createStatCard,
  createStickyHeader,
  createStretchFooter,
  type BranchNavInstance,
} from '@yewdiel21/motion-kit';
import { getTheme, setMode } from '@yewdiel21/motion-kit/theme';

const root = document.documentElement;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) => Array.from(scope.querySelectorAll<T>(sel));
const nf = (min: number, max = min) => new Intl.NumberFormat('es', { minimumFractionDigits: min, maximumFractionDigits: max });
/** Ruta normalizada con barra final, para comparar con los href. */
const here = () => (location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`);

// Los componentes del kit ya pueden animar entradas (sin esto el head script marca `mk-failed` a los 2,5 s).
root.classList.add('mk-ready');

/* ---------- Tema y clases de <html> a través de la navegación ---------- */
// El documento nuevo trae `data-mk-mode="system"` del servidor: se le pasan los atributos vigentes.
document.addEventListener('astro:before-swap', (e) => {
  const next = (e as Event & { newDocument: Document }).newDocument.documentElement;
  for (const name of ['data-mk-theme', 'data-mk-mode', 'data-sl-auto']) {
    const value = root.getAttribute(name);
    if (value === null) next.removeAttribute(name);
    else next.setAttribute(name, value);
  }
  next.className = root.className;
});

/* ---------- Piezas persistentes: se montan una vez ---------- */
const branchNavs = new WeakMap<HTMLElement, BranchNavInstance>();

function mountPersistent() {
  const header = document.querySelector<HTMLElement>('[data-sticky-header]:not([data-sl-init])');
  if (header) {
    header.setAttribute('data-sl-init', '');
    createStickyHeader(header, { expandedHeight: 72, compactHeight: 60, top: 8, threshold: 8, range: 80 });
  }

  // Interruptor de tema (glass-switch con sol/luna): encendido = oscuro.
  const themeSwitch = document.querySelector<HTMLElement>('[data-theme-switch]:not([data-sl-init])');
  if (themeSwitch) {
    themeSwitch.setAttribute('data-sl-init', '');
    const sw = createGlassSwitch(themeSwitch, {
      size: 'sm',
      icons: 'theme',
      checked: getTheme().resolved === 'dark',
      label: 'Tema oscuro',
      onChange: (dark) => {
        root.removeAttribute('data-sl-auto'); // el usuario eligió: deja de seguir al sistema
        setMode(dark ? 'dark' : 'light'); // persiste en localStorage ('selachi-theme')
      },
    });
    // Si el sistema cambia mientras se sigue al sistema, el interruptor lo refleja.
    new MutationObserver(() => {
      const dark = root.getAttribute('data-mk-mode') === 'dark';
      if (sw.checked !== dark) sw.setChecked(dark);
    }).observe(root, { attributes: true, attributeFilter: ['data-mk-mode'] });
  }

  // Menú móvil: drawer del kit; el burger se vuelve una X.
  const menu = document.querySelector<HTMLDialogElement>('#menu-movil:not([data-sl-init])');
  if (menu) {
    menu.setAttribute('data-sl-init', '');
    const burger = document.querySelector<HTMLButtonElement>('.menu-toggle');
    createDrawer(menu, {
      side: 'right',
      labels: { close: 'Cerrar menú' },
      onOpen: () => burger?.setAttribute('aria-expanded', 'true'),
      onClose: () => burger?.setAttribute('aria-expanded', 'false'),
    });
  }
}

/** Marca la página actual en la cabecera y el menú (persisten, así que no lo trae el HTML nuevo). */
function markCurrent() {
  const path = here();
  $$<HTMLAnchorElement>('.nav-links a, #menu-movil a[href]').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    const current = href.startsWith('/docs') && path.startsWith('/docs/');
    if (current) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

/** Árbol de la documentación: el persistente se crea una vez y luego solo se mueve su rama activa. */
function syncBranchNavs(cleanups: Array<() => void>) {
  const path = here();
  $$('[data-branch-nav]').forEach((el) => {
    // el <ul> original (oculto por el kit) también refleja la página actual
    $$<HTMLAnchorElement>(':scope > ul a', el).forEach((a) => {
      if (a.getAttribute('href') === path) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const existing = branchNavs.get(el);
    if (existing) {
      if (existing.active !== path) existing.select(path);
      return;
    }
    const nav = createBranchNav(el, { label: 'Documentación', rowHeight: 36, fontSize: 14, defaultActive: path });
    branchNavs.set(el, nav);
    // Solo el árbol persistente sobrevive a la navegación; el del desplegable móvil se desmonta con su página.
    if (!el.closest('[data-astro-transition-persist]')) {
      cleanups.push(() => {
        nav.destroy();
        branchNavs.delete(el);
      });
    }
  });
}

/* ---------- Piezas de cada página ---------- */
function mountPage(): Array<() => void> {
  const cleanups: Array<() => void> = [];
  const keep = (instance: { destroy(): void }) => cleanups.push(() => instance.destroy());
  const observe = (io: IntersectionObserver) => cleanups.push(() => io.disconnect());

  mountPersistent();
  markCurrent();
  syncBranchNavs(cleanups);

  $$('[data-breadcrumb]').forEach((el) => keep(createBreadcrumb(el, { label: 'Ruta de navegación' })));
  $$('[data-docs-details]').forEach((el) => keep(createDetails(el)));

  // Bloques de código (copiar y resaltado). Las islas React montan los suyos.
  const plain = new Set(['toml', 'text', 'txt']);
  $$('.mk-code-block:not([data-mk-ready])').forEach((el) => {
    if (el.closest('astro-island')) return;
    const raw = el.dataset.lang ?? 'text';
    const lang = raw === 'powershell' || raw === 'ps1' || raw === 'bash' ? 'shell' : raw;
    keep(
      createCodeBlock(el, {
        language: lang,
        title: el.dataset.title || undefined,
        highlight: !plain.has(lang),
        copyLabel: 'Copiar',
        copiedLabel: 'Copiado',
        errorLabel: 'No se pudo copiar',
      }),
    );
  });

  // Entradas al hacer scroll (blur + fade del kit).
  $$('[data-reveal]').forEach((el) =>
    keep(createFadeContent(el, { blur: 8, rise: 12, duration: 600, stagger: 60, eachChild: true, threshold: 0.12, rootMargin: '0px 0px -6% 0px' })),
  );

  // Tarjetas con luz que sigue al cursor.
  $$('[data-glow-group]').forEach((el) => keep(createGlowCard(el, { glowColor: '#00AAFF', size: 260, intensity: 0.5, radius: 16, borderWidth: 1 })));

  // Rendimiento: tarjetas de cifra (Selachi frente a Windows Terminal) y barras.
  $$('[data-stat]').forEach((el) => {
    const unit = el.dataset.unit ?? '';
    const sep = unit === '%' ? ' ' : ' ';
    const f = unit === '%' ? nf(1, 2) : nf(0); // la CPU necesita hasta 2 decimales (0,05 %)
    el.querySelector('.perf-stat-fallback')?.remove();
    keep(
      createStatCard(el, {
        label: el.dataset.label,
        value: Number(el.dataset.value),
        previous: Number(el.dataset.previous),
        positive: 'down',
        comparison: 'frente a Windows Terminal',
        format: (v) => `${f.format(v)}${sep}${unit}`,
        locale: 'es',
      }),
    );
  });

  $$('[data-perf]').forEach((chart) => {
    const play = () => {
      chart.classList.add('is-in');
      if (reduced()) return;
      chart.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
        const f = nf(Number(n.dataset.decimals ?? 0));
        const tween = countTo(n, Number(n.dataset.count), { from: 0, duration: 1.1, format: (v) => f.format(v) });
        cleanups.push(() => tween?.kill());
      });
    };
    if (!('IntersectionObserver' in window)) return play();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(chart);
    observe(io);
  });

  // Índice de la página: marca la sección visible.
  const tocLinks = $$<HTMLAnchorElement>('[data-toc-link]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(tocLinks.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          tocLinks.forEach((a) => a.removeAttribute('aria-current'));
          byId.get(e.target.id)?.setAttribute('aria-current', 'true');
        }
      },
      { rootMargin: '-90px 0px -70% 0px' },
    );
    byId.forEach((_, id) => {
      const h = document.getElementById(id);
      if (h) io.observe(h);
    });
    observe(io);
  }

  // Pie que se estira al llegar al final (solo en pantallas grandes; ver global.css).
  const footer = document.querySelector<HTMLElement>('[data-stretch-footer]');
  if (footer && matchMedia('(min-width: 900px) and (min-height: 700px)').matches) keep(createStretchFooter(footer));

  return cleanups;
}

/* ---------- Ciclo de vida con el ClientRouter ---------- */
let cleanups: Array<() => void> = [];
const unmount = () => {
  for (const fn of cleanups.splice(0)) {
    try {
      fn();
    } catch {
      /* una pieza ya desmontada no impide desmontar las demás */
    }
  }
};
document.addEventListener('astro:page-load', () => {
  unmount(); // por si una navegación se interrumpió antes del swap
  cleanups = mountPage();
});
document.addEventListener('astro:before-swap', unmount);
