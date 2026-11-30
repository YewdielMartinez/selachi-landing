/**
 * Comportamiento global. Todo es mejora progresiva: sin JS la página se lee y se navega entera.
 *
 * Navegación: <ClientRouter /> de Astro cambia de página sin recargar. Este módulo se ejecuta una vez;
 * cada página se monta en `astro:page-load` y se desmonta en `astro:before-swap`. La cabecera, el menú
 * móvil, el toaster y el árbol de la documentación llevan `transition:persist`.
 *
 * Piezas de motion-kit + GSAP: createStickyHeader, createGlassSwitch, createDrawer, createBranchNav,
 * createBreadcrumb, createDetails, createCodeBlock, createFadeContent, createGlowCard, createStatCard,
 * createStretchFooter, createCommandSearch, createImagePreview, createScrollIsland, createMaskText,
 * createTabs, createToaster, toast, blurIn, press, ringPulse, countTo, ScrollTrigger y shark-engine.
 */
import { navigate } from 'astro:transitions/client';
import {
  blurIn,
  countTo,
  createBranchNav,
  createBreadcrumb,
  createCodeBlock,
  createCommandSearch,
  createDetails,
  createDrawer,
  createFadeContent,
  createFillText,
  createGlassSwitch,
  createGlowCard,
  createImagePreview,
  createMarquee,
  createMaskText,
  createScrollIsland,
  createSlotText,
  createStatCard,
  createStickyHeader,
  createStretchFooter,
  createTabs,
  createToaster,
  createWeightHover,
  createWords,
  gsap,
  press,
  registerMotion,
  ringPulse,
  ScrollTrigger,
  toast,
  type BranchNavInstance,
  type BranchNavItem,
  type CommandItem,
  type CommandSearchInstance,
  type FillTextInstance,
  type MaskTextInstance,
  type SlotTextInstance,
  type StatCardInstance,
  type WeightHoverInstance,
  type WordsInstance,
} from '@yewdiel21/motion-kit';
import { getTheme, setMode } from '@yewdiel21/motion-kit/theme';
import { mountBrandShark, mountCtaShark, mountHeroShark } from './shark-engine';
import { mountAsciiShark } from './ascii-shark';
import { mountSmoothScroll, refreshSmoothScroll, smoothScrollTo } from './smooth-scroll';
import {
  applyDocMeta,
  applyDomTranslations,
  getLang,
  onLangChange,
  PERF_I18N,
  setLang,
  UI_TEXT,
  type Lang,
} from '../lib/i18n';
import { REPO_URL } from '../lib/site';

registerMotion();
gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) => Array.from(scope.querySelectorAll<T>(sel));
const nf = (locale: string, min: number, max = min) => new Intl.NumberFormat(locale, { minimumFractionDigits: min, maximumFractionDigits: max });
/** Ruta normalizada con barra final, para comparar con los href. */
const here = () => (location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`);

// Los componentes del kit ya pueden animar entradas (sin esto el head script marca `mk-failed` a los 2,5 s).
root.classList.add('mk-ready');

/* ---------- Tema, idioma y clases de <html> a través de la navegación ---------- */
// El documento nuevo trae `data-mk-mode="system"` y `data-sl-lang="es"` del servidor: se le pasan los atributos vigentes.
document.addEventListener('astro:before-swap', (e) => {
  const next = (e as Event & { newDocument: Document }).newDocument.documentElement;
  for (const name of ['data-mk-theme', 'data-mk-mode', 'data-sl-auto', 'data-sl-lang', 'lang']) {
    const value = root.getAttribute(name);
    if (value === null) next.removeAttribute(name);
    else next.setAttribute(name, value);
  }
  next.className = root.className;
  // El documento nuevo entra ya traducido (textos data-i18n, título y descripción): sin parpadeo.
  const lang = getLang();
  if (lang === 'en') {
    const newDoc = (e as Event & { newDocument: Document }).newDocument;
    applyDomTranslations(lang, newDoc);
    applyDocMeta(lang, newDoc);
  }
});

/* ---------- Paleta de comandos (items bilingües) ---------- */
function getCommandItems(lang: Lang): CommandItem[] {
  if (lang === 'en') {
    return [
      { id: 'nav:home', label: 'Home', group: 'Navigation', hint: '/', href: '/', icon: '↗' },
      { id: 'nav:features', label: 'Features', group: 'Navigation', hint: '#funciones', href: '/#funciones', keywords: ['tokens', 'git', 'processes', 'viewer'] },
      { id: 'nav:agents', label: 'Agent delegation', group: 'Navigation', hint: '#agentes', href: '/#agentes', keywords: ['mcp', 'harness', 'subagent'] },
      { id: 'nav:perf', label: 'Measured performance', group: 'Navigation', hint: '#rendimiento', href: '/#rendimiento', keywords: ['ram', 'cpu', 'startup', 'bench'] },
      { id: 'nav:download', label: 'Download for Windows', group: 'Navigation', hint: '#descargar', href: '/#descargar', keywords: ['install', 'github'] },

      { id: 'doc:install', label: 'Install', group: 'Documentation', hint: '/docs/instalar/', href: '/docs/instalar/' },
      { id: 'doc:quickstart', label: 'Getting started', group: 'Documentation', hint: '/docs/primeros-pasos/', href: '/docs/primeros-pasos/' },
      { id: 'doc:agents', label: 'Agents & delegation', group: 'Documentation', hint: '/docs/agentes-y-delegacion/', href: '/docs/agentes-y-delegacion/' },
      { id: 'doc:shortcuts', label: 'Shortcuts', group: 'Documentation', hint: '/docs/atajos/', href: '/docs/atajos/' },
      { id: 'doc:config', label: 'Configuration', group: 'Documentation', hint: '/docs/configuracion/', href: '/docs/configuracion/' },

      { id: 'action:sonar', label: 'Emit shark sonar ping', group: 'Actions', hint: 'Shark', icon: '◎', keywords: ['mascot', 'shark', 'pulse'] },
      { id: 'action:race', label: 'Simulate startup in real time', group: 'Actions', hint: '236 ms', icon: '▸', keywords: ['benchmark', 'speed', 'startup'] },
      { id: 'action:theme', label: 'Toggle theme (Dark / Light)', group: 'Actions', hint: 'Theme', icon: '◐', keywords: ['oled', 'dark', 'light'] },
      { id: 'action:lang', label: 'Cambiar idioma a Español (ES)', group: 'Actions', hint: 'ES / EN', icon: '⇄', keywords: ['language', 'spanish', 'english'] },
      { id: 'ext:github', label: 'Open Selachi on GitHub', group: 'Links', hint: 'GitHub', href: REPO_URL, icon: '↗' },
    ];
  }
  return [
    { id: 'nav:home', label: 'Inicio', group: 'Navegación', hint: '/', href: '/', icon: '↗' },
    { id: 'nav:features', label: 'Funciones', group: 'Navegación', hint: '#funciones', href: '/#funciones', keywords: ['tokens', 'git', 'procesos', 'visor'] },
    { id: 'nav:agents', label: 'Delegación entre agentes', group: 'Navegación', hint: '#agentes', href: '/#agentes', keywords: ['mcp', 'harness', 'subagente'] },
    { id: 'nav:perf', label: 'Rendimiento medido', group: 'Navegación', hint: '#rendimiento', href: '/#rendimiento', keywords: ['ram', 'cpu', 'arranque', 'bench'] },
    { id: 'nav:download', label: 'Descargar para Windows', group: 'Navegación', hint: '#descargar', href: '/#descargar', keywords: ['instalar', 'github'] },

    { id: 'doc:install', label: 'Instalar', group: 'Documentación', hint: '/docs/instalar/', href: '/docs/instalar/' },
    { id: 'doc:quickstart', label: 'Primeros pasos', group: 'Documentación', hint: '/docs/primeros-pasos/', href: '/docs/primeros-pasos/' },
    { id: 'doc:agents', label: 'Agentes y delegación', group: 'Documentación', hint: '/docs/agentes-y-delegacion/', href: '/docs/agentes-y-delegacion/' },
    { id: 'doc:shortcuts', label: 'Atajos', group: 'Documentación', hint: '/docs/atajos/', href: '/docs/atajos/' },
    { id: 'doc:config', label: 'Configuración', group: 'Documentación', hint: '/docs/configuracion/', href: '/docs/configuracion/' },

    { id: 'action:sonar', label: 'Emitir sonar del tiburón', group: 'Acciones', hint: 'Tiburón', icon: '◎', keywords: ['mascota', 'tiburon', 'pulso'] },
    { id: 'action:race', label: 'Simular arranque en tiempo real', group: 'Acciones', hint: '236 ms', icon: '▸', keywords: ['benchmark', 'velocidad', 'arranque'] },
    { id: 'action:theme', label: 'Cambiar tema (Oscuro / Claro)', group: 'Acciones', hint: 'Tema', icon: '◐', keywords: ['oled', 'oscuro', 'claro'] },
    { id: 'action:lang', label: 'Switch language to English (EN)', group: 'Acciones', hint: 'ES / EN', icon: '⇄', keywords: ['idioma', 'ingles', 'english'] },
    { id: 'ext:github', label: 'Abrir código en GitHub', group: 'Enlaces', hint: 'GitHub', href: REPO_URL, icon: '↗' },
  ];
}

/* ---------- Piezas persistentes: se montan una vez ---------- */
const branchNavs = new Map<HTMLElement, BranchNavInstance>();
/** Etiquetas del árbol en los dos idiomas, leídas una vez del marcado (cada texto lleva <L es en>). */
const branchItems = new WeakMap<HTMLElement, Record<Lang, BranchNavItem[]>>();

function readBranchItems(el: HTMLElement): Record<Lang, BranchNavItem[]> {
  const textIn = (node: Element | null, lang: Lang) =>
    (node?.querySelector(`[data-lang="${lang}"]`)?.textContent ?? node?.textContent ?? '').trim();
  const build = (lang: Lang): BranchNavItem[] =>
    $$<HTMLLIElement>(':scope > ul > li', el).map((li) => ({
      label: textIn(li.querySelector(':scope > span'), lang),
      children: $$<HTMLAnchorElement>(':scope > ul > li > a', li).map((a) => ({
        value: a.getAttribute('href') ?? '',
        href: a.getAttribute('href') ?? undefined,
        label: textIn(a, lang),
      })),
    }));
  return { es: build('es'), en: build('en') };
}

function mountBranchNav(el: HTMLElement, path: string): BranchNavInstance {
  let items = branchItems.get(el);
  if (!items) {
    items = readBranchItems(el);
    branchItems.set(el, items);
  }
  const lang = getLang();
  // Con `items` el kit no oculta el marcado original: se oculta aquí (queda como respaldo sin JS).
  const source = el.querySelector<HTMLElement>(':scope > ul');
  if (source) source.hidden = true;
  return createBranchNav(el, {
    items: items[lang],
    defaultOpen: items[lang].map((_, i) => i),
    label: UI_TEXT[lang]['docs.label'],
    rowHeight: 36,
    fontSize: 14,
    defaultActive: path,
  });
}

// Al cambiar de idioma, el árbol (también el persistente) se vuelve a montar con las etiquetas nuevas.
onLangChange(() => {
  branchNavs.forEach((nav, el) => {
    const active = nav.active || here();
    nav.destroy();
    if (!el.isConnected) {
      branchNavs.delete(el);
      return;
    }
    branchNavs.set(el, mountBranchNav(el, active));
  });
});
let commandPalette: CommandSearchInstance | null = null;
let persistentLangBound = false;

function syncLangButtons(lang: Lang) {
  $$<HTMLButtonElement>('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === lang;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function mountPersistent() {
  const header = document.querySelector<HTMLElement>('[data-sticky-header]:not([data-sl-init])');
  if (header) {
    header.setAttribute('data-sl-init', '');
    createStickyHeader(header, { expandedHeight: 72, compactHeight: 60, top: 8, threshold: 8, range: 80 });
  }

  const brand = document.querySelector<HTMLElement>('.site-header a.brand:not([data-sl-init])');
  if (brand) {
    brand.setAttribute('data-sl-init', '');
    mountBrandShark(brand);
  }

  const toasterHost = document.querySelector<HTMLElement>('[data-site-toaster]:not([data-sl-init])');
  if (toasterHost) {
    toasterHost.setAttribute('data-sl-init', '');
    createToaster(toasterHost);
  }

  // Interruptor de tema (glass-switch con sol/luna): encendido = oscuro.
  const themeSwitch = document.querySelector<HTMLElement>('[data-theme-switch]:not([data-sl-init])');
  if (themeSwitch) {
    themeSwitch.setAttribute('data-sl-init', '');
    const sw = createGlassSwitch(themeSwitch, {
      size: 'sm',
      icons: 'theme',
      checked: getTheme().resolved === 'dark',
      label: UI_TEXT[getLang()]['header.themeLabel'],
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

  // Selector de idioma persistente (cabecera y menú móvil).
  if (!persistentLangBound) {
    persistentLangBound = true;
    syncLangButtons(getLang());
    document.addEventListener('click', (e) => {
      const btn = (e.target as Element | null)?.closest<HTMLButtonElement>('[data-lang-btn]');
      if (!btn) return;
      const next = btn.dataset.langBtn === 'en' ? 'en' : 'es';
      if (next === getLang()) return;
      setLang(next);
      syncLangButtons(next);
    });
    onLangChange((lang) => {
      syncLangButtons(lang);
      commandPalette?.setItems(getCommandItems(lang));
    });
  }

  // Paleta de comandos Ctrl+K persistente.
  const cmdRoot = document.querySelector<HTMLElement>('[data-command-search]:not([data-sl-init])');
  if (cmdRoot) {
    cmdRoot.setAttribute('data-sl-init', '');
    const initLang = getLang();
    commandPalette = createCommandSearch(cmdRoot, {
      items: getCommandItems(initLang),
      placeholder: UI_TEXT[initLang]['cmd.placeholder'],
      emptyLabel: UI_TEXT[initLang]['cmd.empty'],
      label: UI_TEXT[initLang]['cmd.label'],
      labels: { results: UI_TEXT[initLang]['cmd.results'] },
    });

    cmdRoot.addEventListener('mk:select', (ev) => {
      const item = (ev as CustomEvent<{ item: CommandItem }>).detail?.item;
      if (!item) return;
      const lang = getLang();

      if (item.id === 'action:theme') {
        ev.preventDefault();
        root.removeAttribute('data-sl-auto');
        const nextDark = root.getAttribute('data-mk-mode') !== 'dark';
        setMode(nextDark ? 'dark' : 'light');
        toast(UI_TEXT[lang][nextDark ? 'toast.themeDark' : 'toast.themeLight'], { duration: 2000 });
        return;
      }

      if (item.id === 'action:lang') {
        ev.preventDefault();
        const next: Lang = lang === 'es' ? 'en' : 'es';
        setLang(next);
        return;
      }

      if (item.id === 'action:sonar') {
        ev.preventDefault();
        const triggerPing = () => {
          window.dispatchEvent(new CustomEvent('selachi:shark-ping', { detail: { col: 30 } }));
          toast(UI_TEXT[getLang()]['toast.sonar'], { duration: 2000 });
        };
        if (here() !== '/') {
          void navigate('/');
          setTimeout(triggerPing, 350);
        } else {
          smoothScrollTo(0);
          setTimeout(triggerPing, 220);
        }
        return;
      }

      if (item.id === 'action:race') {
        ev.preventDefault();
        const startRace = () => {
          const raceEl = document.querySelector<HTMLElement>('[data-startup-race]');
          const raceBtn = raceEl?.querySelector<HTMLButtonElement>('[data-race-btn]');
          raceEl?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
          setTimeout(() => raceBtn?.click(), 260);
        };
        if (here() !== '/') {
          void navigate('/#rendimiento');
          setTimeout(startRace, 420);
        } else {
          startRace();
        }
        return;
      }

      if (item.href && item.href.startsWith('/')) {
        ev.preventDefault();
        void navigate(item.href);
      }
    });
  }

  // Menú móvil: drawer del kit; el burger se vuelve una X.
  const menu = document.querySelector<HTMLDialogElement>('#menu-movil:not([data-sl-init])');
  if (menu) {
    menu.setAttribute('data-sl-init', '');
    const burger = document.querySelector<HTMLButtonElement>('.menu-toggle');
    createDrawer(menu, {
      side: 'right',
      labels: { close: UI_TEXT[getLang()]['header.closeMenu'] },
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
    $$<HTMLAnchorElement>(':scope > ul a', el).forEach((a) => {
      if (a.getAttribute('href') === path) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const existing = branchNavs.get(el);
    if (existing) {
      if (existing.active !== path) existing.select(path);
      return;
    }
    const nav = mountBranchNav(el, path);
    branchNavs.set(el, nav);
    if (!el.closest('[data-astro-transition-persist]')) {
      cleanups.push(() => {
        branchNavs.get(el)?.destroy();
        branchNavs.delete(el);
      });
    }
  });
}

/* ---------- Simulador de arranque en tiempo real (ms reales) ---------- */
function mountStartupRace(el: HTMLElement): () => void {
  const btn = el.querySelector<HTMLButtonElement>('[data-race-btn]');
  const clock = el.querySelector<HTMLElement>('[data-race-clock]');
  const lanes = $$<HTMLElement>('[data-race-lane]', el).map((lane) => ({
    lane,
    key: lane.dataset.raceLane as 'selachi' | 'wt' | 'warp',
    ms: Number(lane.dataset.ms ?? 0),
    bar: lane.querySelector<HTMLElement>('[data-race-bar]'),
    runner: lane.querySelector<HTMLElement>('[data-race-runner]'),
    status: lane.querySelector<HTMLElement>('[data-race-status]'),
  }));
  const selachiMs = lanes.find((l) => l.key === 'selachi')?.ms ?? 236;
  const maxMs = Math.max(...lanes.map((l) => l.ms), 481);

  let tl: gsap.core.Timeline | null = null;
  let hasRun = false;

  const paintWaiting = () => {
    const t = PERF_I18N[getLang()].race;
    if (clock) clock.textContent = '0 ms';
    lanes.forEach(({ lane, bar, runner, status }) => {
      lane.classList.remove('is-done', 'is-running');
      if (bar) bar.style.transform = 'scaleX(0)';
      if (runner) {
        runner.style.opacity = '0';
        runner.style.transform = 'translateX(0px)';
      }
      if (status) status.textContent = t.waiting;
    });
    if (btn) btn.textContent = t.simulate;
  };

  const paintFinished = () => {
    const t = PERF_I18N[getLang()].race;
    if (clock) clock.textContent = `${maxMs} ms`;
    lanes.forEach(({ lane, key, ms, bar, runner, status }) => {
      lane.classList.remove('is-running');
      lane.classList.add('is-done');
      if (bar) bar.style.transform = 'scaleX(1)';
      if (runner && bar) {
        const trackW = bar.parentElement?.clientWidth ?? 0;
        const barW = (ms / maxMs) * trackW;
        runner.style.opacity = '1';
        runner.style.transform = `translateX(${Math.max(0, barW - 7)}px)`;
      }
      if (status) {
        status.textContent = key === 'selachi' ? t.ready(ms) : t.delta(ms, ms - selachiMs);
      }
    });
    if (btn) btn.textContent = t.replay;
  };

  const run = () => {
    tl?.kill();
    hasRun = true;
    const t = PERF_I18N[getLang()].race;

    if (reduced()) {
      paintFinished();
      return;
    }

    if (btn) {
      press(btn);
      btn.textContent = t.replay;
    }

    const state = { ms: 0 };
    tl = gsap.timeline();

    lanes.forEach(({ lane, key, ms, bar, runner, status }) => {
      lane.classList.remove('is-done');
      lane.classList.add('is-running');
      if (status) status.textContent = t.running;
      if (bar) gsap.set(bar, { scaleX: 0 });
      if (runner) gsap.set(runner, { x: 0, opacity: 1 });

      const trackW = bar?.parentElement?.clientWidth ?? 0;
      const barW = (ms / maxMs) * trackW;

      if (bar) {
        tl!.to(
          bar,
          {
            scaleX: 1,
            duration: ms / 1000,
            ease: 'power2.out',
            onUpdate: runner
              ? () => {
                  const p = Number(gsap.getProperty(bar, 'scaleX')) || 0;
                  gsap.set(runner, { x: p * barW });
                }
              : undefined,
            onComplete: () => {
              lane.classList.remove('is-running');
              lane.classList.add('is-done');
              const currText = PERF_I18N[getLang()].race;
              if (status) {
                status.textContent = key === 'selachi' ? currText.ready(ms) : currText.delta(ms, ms - selachiMs);
              }
              if (key === 'selachi') ringPulse(lane, 'var(--sl-signal)');
            },
          },
          0,
        );
      }
    });

    tl.to(
      state,
      {
        ms: maxMs,
        duration: maxMs / 1000,
        ease: 'none',
        onUpdate: () => {
          if (clock) clock.textContent = `${Math.round(state.ms)} ms`;
        },
      },
      0,
    );
  };

  paintWaiting();
  const onClick = () => run();
  btn?.addEventListener('click', onClick);
  const offLang = onLangChange(() => {
    if (hasRun && (!tl || !tl.isActive())) paintFinished();
    else if (!hasRun) paintWaiting();
  });

  return () => {
    tl?.kill();
    btn?.removeEventListener('click', onClick);
    offLang();
  };
}

/* ---------- Piezas de cada página ---------- */
function mountPage(): Array<() => void> {
  const cleanups: Array<() => void> = [];
  const keep = (instance: { destroy(): void }) => cleanups.push(() => instance.destroy());
  const observe = (io: IntersectionObserver) => cleanups.push(() => io.disconnect());
  // Piezas que no están en la primera pantalla: se montan en tareas aparte cuando el hilo está libre,
  // para no alargar la tarea larga del arranque. Si se cambia de página antes, no llegan a montarse.
  let pageAlive = true;
  const later = (fn: () => void) => {
    const run = () => {
      if (pageAlive) fn();
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = requestIdleCallback(run, { timeout: 1200 });
      cleanups.push(() => cancelIdleCallback(id));
    } else {
      const id = window.setTimeout(run, 60);
      cleanups.push(() => window.clearTimeout(id));
    }
  };
  cleanups.push(() => {
    pageAlive = false;
  });

  mountPersistent();
  markCurrent();
  syncBranchNavs(cleanups);

  const initialLang = getLang();
  applyDomTranslations(initialLang);
  applyDocMeta(initialLang);
  root.removeAttribute('data-sl-pending');

  // Botón para abrir la paleta Ctrl+K desde tarjetas o contenido de página.
  const onPageClick = (e: Event) => {
    const target = e.target as Element | null;
    const openCmd = target?.closest('[data-open-command]');
    if (openCmd) {
      e.preventDefault();
      commandPalette?.open();
      return;
    }

    const copyBtn = target?.closest<HTMLButtonElement>('[data-copy-cmd]');
    if (copyBtn) {
      const cmd = copyBtn.dataset.copyCmd;
      if (!cmd) return;
      press(copyBtn);
      const l = getLang();
      navigator.clipboard?.writeText(cmd).then(
        () => toast(UI_TEXT[l]['toast.copied'], { origin: copyBtn, duration: 2200 }),
        () => toast(UI_TEXT[l]['toast.copyError'], { origin: copyBtn, tone: 'error', duration: 2600 }),
      );
      return;
    }

    const backTop = target?.closest<HTMLElement>('[data-back-top]');
    if (backTop) {
      e.preventDefault();
      press(backTop);
      smoothScrollTo(0);
    }
  };
  document.addEventListener('click', onPageClick);
  cleanups.push(() => document.removeEventListener('click', onPageClick));

  // Breadcrumbs y detalles en docs.
  // Migas en los dos idiomas: se leen del marcado (<L es en>) antes de que el kit lo reemplace.
  const crumbsIn = (el: HTMLElement, lang: Lang) =>
    $$<HTMLLIElement>('li', el).map((li) => {
      const link = li.querySelector('a');
      const label = (li.querySelector(`[data-lang="${lang}"]`)?.textContent ?? li.textContent ?? '').trim();
      return { label, href: link?.getAttribute('href') ?? undefined };
    });
  const breadcrumbs = $$('[data-breadcrumb]').map((el) => {
    const items = { es: crumbsIn(el, 'es'), en: crumbsIn(el, 'en') };
    const inst = createBreadcrumb(el, { items: items[initialLang], label: UI_TEXT[initialLang]['docs.breadcrumb'] });
    keep(inst);
    return { inst, items };
  });
  $$('[data-docs-details]').forEach((el) => keep(createDetails(el)));

  // Bloques de código (copiar y resaltado). Las islas React montan los suyos.
  const plain = new Set(['toml', 'text', 'txt']);
  const mountCodeBlock = (el: HTMLElement) => {
    if (el.hasAttribute('data-mk-ready')) return;
    const raw = el.dataset.lang ?? 'text';
    const lang = raw === 'powershell' || raw === 'ps1' || raw === 'bash' ? 'shell' : raw;
    const en = getLang() === 'en';
    keep(
      createCodeBlock(el, {
        language: lang,
        title: el.dataset.title || undefined,
        highlight: !plain.has(lang),
        copyLabel: en ? 'Copy' : 'Copiar',
        copiedLabel: en ? 'Copied' : 'Copiado',
        errorLabel: en ? 'Could not copy' : 'No se pudo copiar',
      }),
    );
  };
  $$('.mk-code-block:not([data-mk-ready])').forEach((el) => {
    if (el.closest('astro-island')) return;
    // La versión de la página en el otro idioma está oculta: su código se resalta después, sin prisa.
    const pageLang = el.closest('.prose[data-lang]')?.getAttribute('data-lang');
    if (pageLang && pageLang !== initialLang) later(() => mountCodeBlock(el));
    else mountCodeBlock(el);
  });

  // Hero: SplitText por líneas + stagger en subtítulo/CTAs + tiburón interactivo.
  const heroTitle = document.querySelector<HTMLElement>('[data-hero-title]');
  let heroMask: MaskTextInstance | null = null;
  if (heroTitle) {
    heroMask = createMaskText(heroTitle, { by: 'lines', trigger: 'load', once: true, duration: 0.72, stagger: 0.08 });
    cleanups.push(() => {
      heroMask?.destroy();
      heroMask = null;
    });
  }

  // Titular del hero con peso variable bajo el cursor (DM Sans es variable en `wght`). Se monta cuando
  // termina la entrada por líneas: las dos recetas parten el texto y no pueden convivir.
  let heroWeight: WeightHoverInstance | null = null;
  const mountHeroWeight = () => {
    heroWeight?.destroy();
    heroWeight = null;
    if (!heroTitle || !fineHover() || reduced()) return;
    heroMask?.destroy();
    heroMask = null;
    heroWeight = createWeightHover(heroTitle, { axis: 'wght', rest: 600, near: 840, radius: 220, lerp: 0.12 });
  };
  if (heroTitle && fineHover() && !reduced()) {
    const t = window.setTimeout(() => {
      if (pageAlive) mountHeroWeight();
    }, 1500);
    cleanups.push(() => {
      window.clearTimeout(t);
      heroWeight?.destroy();
      heroWeight = null;
    });
  }

  const heroStagger = $$<HTMLElement>('[data-hero-stagger]');
  const heroStage = document.querySelector<HTMLElement>('.hero-stage');

  // Entradas al hacer scroll (blur + fade del kit).
  $$('[data-reveal]').forEach((el) =>
    keep(createFadeContent(el, { blur: 8, rise: 12, duration: 600, stagger: 60, eachChild: true, threshold: 0.12, rootMargin: '0px 0px -6% 0px' })),
  );

  // Tarjetas con luz que sigue al cursor.
  $$('[data-glow-group]').forEach((el) => keep(createGlowCard(el, { glowColor: '#00AAFF', size: 260, intensity: 0.5, radius: 16, borderWidth: 1 })));

  // Tira de herramientas compatibles (receta marquee del kit; CSS puro, se para con reduced-motion).
  later(() => $$('[data-stack-marquee]').forEach((el) => keep(createMarquee(el, { speed: 3.2 }))));

  // Hero: luz de acento suave que sigue al cursor.
  const heroEl = document.querySelector<HTMLElement>('[data-hero]');
  if (heroEl && fineHover() && !reduced()) {
    const glow = { x: 70, y: 30 };
    const applyGlow = () => {
      heroEl.style.setProperty('--hx', `${glow.x.toFixed(2)}%`);
      heroEl.style.setProperty('--hy', `${glow.y.toFixed(2)}%`);
    };
    const glowX = gsap.quickTo(glow, 'x', { duration: 0.8, ease: 'power3.out', onUpdate: applyGlow });
    const glowY = gsap.quickTo(glow, 'y', { duration: 0.8, ease: 'power3.out', onUpdate: applyGlow });
    const onHeroMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--ho', '1');
      glowX(((e.clientX - r.left) / r.width) * 100);
      glowY(((e.clientY - r.top) / r.height) * 100);
    };
    const onHeroLeave = () => heroEl.style.setProperty('--ho', '0');
    heroEl.addEventListener('pointermove', onHeroMove);
    heroEl.addEventListener('pointerleave', onHeroLeave);
    cleanups.push(() => {
      heroEl.removeEventListener('pointermove', onHeroMove);
      heroEl.removeEventListener('pointerleave', onHeroLeave);
      gsap.killTweensOf(glow);
      ['--hx', '--hy', '--ho'].forEach((v) => heroEl.style.removeProperty(v));
    });
  }

  // Tiburón Hero y CTA.
  const heroShark = document.querySelector<HTMLElement>('[data-shark-hero]');
  if (heroShark) cleanups.push(mountHeroShark(heroShark));

  const ctaShark = document.querySelector<HTMLElement>('[data-shark-cta]');
  if (ctaShark) later(() => cleanups.push(mountCtaShark(ctaShark)));

  const asciiSection = document.querySelector<HTMLElement>('[data-ascii-shark-section]');
  if (asciiSection) later(() => cleanups.push(mountAsciiShark(asciiSection)));

  // Hero Showcase: 4 vistas interactivas sincronizadas con el tiburón y SlotText en el pie.
  const showcase = document.querySelector<HTMLElement>('[data-hero-showcase]');
  let currentCapId = 'chat';
  let slotCap: SlotTextInstance | null = null;
  if (showcase) {
    const tabList = showcase.querySelector<HTMLElement>('[data-mk="tabs"]');
    const panels = $$<HTMLElement>('[data-hero-panel]', showcase);
    const capEl = showcase.querySelector<HTMLElement>('[data-showcase-cap]');
    const tabButtons = tabList ? $$<HTMLButtonElement>('[data-mk-tab]', tabList) : [];
    const pingCols = [30, 22, 14, 6];

    if (capEl) {
      currentCapId = capEl.dataset.capId ?? 'chat';
      const initialCap = UI_TEXT[initialLang][`showcase.cap.${currentCapId}`] ?? capEl.textContent ?? '';
      slotCap = createSlotText(capEl, { duration: 360, stagger: 14, text: initialCap });
      keep(slotCap);
    }

    const syncShowcase = (idx: number, animatePanel: boolean) => {
      const lang = getLang();
      const activeBtn = tabButtons[idx];
      const id = activeBtn?.dataset.mkTab ?? 'chat';
      currentCapId = id;
      panels.forEach((p, i) => {
        const active = i === idx;
        p.hidden = !active;
        if (active && animatePanel && !reduced()) {
          blurIn(p, { from: 'soft', duration: 0.35 });
        }
      });
      const capText = UI_TEXT[lang][`showcase.cap.${id}`];
      if (capText) {
        if (slotCap) slotCap.set(capText);
        else if (capEl) capEl.textContent = capText;
      }
      if (animatePanel) {
        window.dispatchEvent(
          new CustomEvent('selachi:shark-ping', {
            detail: { col: pingCols[idx] ?? 24, label: id },
          }),
        );
      }
    };

    if (tabList) {
      keep(
        createTabs(tabList, {
          onSelect: (idx) => syncShowcase(idx, true),
        }),
      );
    }
  }

  // Recetas de texto de motion-kit: Words (titulares), FillText (entradas) y WeightHover (peso variable).
  // Todas están por debajo de la primera pantalla: se parten (SplitText) en una tarea aparte.
  const wordsItems: Array<{ el: HTMLElement; key: string; inst: WordsInstance }> = [];
  later(() => {
    const lang = getLang();
    $$<HTMLElement>('[data-words-key]').forEach((el) => {
      const key = el.dataset.wordsKey!;
      if (lang !== 'es' && UI_TEXT[lang][key] !== undefined) {
        el.textContent = UI_TEXT[lang][key];
      }
      const inst: WordsInstance = createWords(el, {
        by: 'words',
        trigger: 'scroll',
        start: 'top 88%',
        duration: 0.72,
        stagger: 0.05,
      });
      keep(inst);
      wordsItems.push({ el, key, inst });
    });
  });

  const fillItems: Array<{ el: HTMLElement; key: string; inst: FillTextInstance | null }> = $$<HTMLElement>('[data-fill-key]').map((el) => ({
    el,
    key: el.dataset.fillKey!,
    inst: null,
  }));
  const mountFillItem = (item: (typeof fillItems)[number], lang: Lang) => {
    item.inst?.destroy();
    item.inst = null;
    const text = UI_TEXT[lang][item.key];
    if (text !== undefined) item.el.textContent = text;
    item.inst = createFillText(item.el, { from: 0.24, start: 'top 88%', end: 'top 46%' });
  };
  fillItems.forEach((item) => {
    later(() => mountFillItem(item, getLang()));
    cleanups.push(() => {
      item.inst?.destroy();
      item.inst = null;
    });
  });

  const weightItems: Array<{ el: HTMLElement; key: string; inst: WeightHoverInstance | null }> = $$<HTMLElement>('[data-weight-key]').map((el) => ({
    el,
    key: el.dataset.weightKey!,
    inst: null,
  }));
  const mountWeightItem = (item: (typeof weightItems)[number], lang: Lang) => {
    item.inst?.destroy();
    item.inst = null;
    const text = UI_TEXT[lang][item.key];
    if (text !== undefined) item.el.textContent = text;
    if (fineHover() && !reduced()) {
      item.inst = createWeightHover(item.el, { axis: 'wght', rest: 600, near: 860, radius: 170, lerp: 0.14 });
    }
  };
  weightItems.forEach((item) => {
    later(() => mountWeightItem(item, getLang()));
    cleanups.push(() => {
      item.inst?.destroy();
      item.inst = null;
    });
  });

  // Lightbox para capturas (<Shot zoomable />): sincroniza src oscuro/claro y abre con click o teclado.
  const mainEl = document.querySelector<HTMLElement>('main');
  const zoomShots = mainEl ? $$<HTMLElement>('[data-mk-image]', mainEl) : [];
  if (mainEl && zoomShots.length) {
    const syncShotSources = () => {
      const isLight = root.getAttribute('data-mk-mode') === 'light';
      zoomShots.forEach((fig) => {
        const darkImg = fig.querySelector<HTMLImageElement>('img.shot-dark');
        const lightImg = fig.querySelector<HTMLImageElement>('img.shot-light');
        const picked = isLight && lightImg ? lightImg : darkImg;
        const src = picked?.currentSrc || picked?.getAttribute('src') || '';
        if (src) fig.dataset.mkSrc = src;
      });
    };
    syncShotSources();

    const modeObs = new MutationObserver(syncShotSources);
    modeObs.observe(root, { attributes: true, attributeFilter: ['data-mk-mode'] });
    cleanups.push(() => modeObs.disconnect());

    const onShotKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const fig = (e.target as Element | null)?.closest<HTMLElement>('[data-mk-image]');
      if (!fig) return;
      e.preventDefault();
      syncShotSources();
      fig.click();
    };
    mainEl.addEventListener('keydown', onShotKey);
    cleanups.push(() => mainEl.removeEventListener('keydown', onShotKey));

    keep(
      createImagePreview(mainEl, {
        loop: true,
        strip: true,
        labels: {
          close: UI_TEXT[initialLang]['shot.close'],
          prev: UI_TEXT[initialLang]['shot.prev'],
          next: UI_TEXT[initialLang]['shot.next'],
          dialog: UI_TEXT[initialLang]['shot.dialog'],
        },
      }),
    );
  }

  // Rendimiento: tarjetas de cifra (Selachi frente a Windows Terminal) y simulador de arranque.
  const statCards: Array<{
    id: 'ram' | 'startup' | 'cpu';
    unit: string;
    instance: StatCardInstance;
  }> = [];

  const formatStatValue = (lang: Lang, unit: string, v: number) => {
    const locale = lang === 'en' ? 'en-US' : 'es';
    const sep = unit === '%' ? (lang === 'en' ? '' : ' ') : ' ';
    const f = unit === '%' ? nf(locale, 1, 2) : nf(locale, 0);
    return `${f.format(v)}${sep}${unit}`;
  };

  $$('[data-stat]').forEach((el) => {
    const id = (el.dataset.statId as 'ram' | 'startup' | 'cpu' | undefined) ?? 'ram';
    const unit = el.dataset.unit ?? '';
    el.querySelector('.perf-stat-fallback')?.remove();
    const t = PERF_I18N[initialLang];
    const instance = createStatCard(el, {
      label: t.stats[id].short,
      value: Number(el.dataset.value),
      previous: Number(el.dataset.previous),
      positive: 'down',
      comparison: t.comparison,
      format: (v) => formatStatValue(getLang(), unit, v),
      locale: initialLang === 'en' ? 'en-US' : 'es',
    });
    keep(instance);
    statCards.push({ id, unit, instance });
  });

  $$('[data-perf]').forEach((chart) => {
    const play = () => {
      chart.classList.add('is-in');
      if (reduced()) return;
      const locale = getLang() === 'en' ? 'en-US' : 'es';
      chart.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
        const dec = Number(n.dataset.decimals ?? 0);
        const f = nf(locale, dec);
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

  const raceEl = document.querySelector<HTMLElement>('[data-startup-race]');
  if (raceEl) cleanups.push(mountStartupRace(raceEl));

  // Coreografía GSAP ScrollTrigger por página (reverting limpio al navegar).
  const headerProgress = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const progressFill = headerProgress?.querySelector<HTMLElement>('[data-scroll-progress-fill]');
  const progressFin = headerProgress?.querySelector<HTMLElement>('[data-scroll-progress-fin]');

  const gsapCtx = gsap.context(() => {
    if (!reduced() && heroStagger.length) {
      gsap.from(heroStagger, {
        opacity: 0,
        y: 16,
        duration: 0.65,
        stagger: 0.08,
        delay: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    if (!reduced() && heroStage) {
      gsap.fromTo(
        heroStage,
        { scale: 0.94, y: 22 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: heroStage,
            start: 'top 95%',
            end: 'top 40%',
            scrub: 0.5,
          },
        },
      );
    }

    const heroSection = document.querySelector<HTMLElement>('.hero');
    const heroCopyEl = heroSection?.querySelector<HTMLElement>('.hero-copy');
    const heroSharkEl = heroSection?.querySelector<HTMLElement>('.hero-shark');
    if (!reduced() && heroSection && (heroCopyEl || heroSharkEl)) {
      if (heroCopyEl) {
        gsap.to(heroCopyEl, {
          y: -26,
          ease: 'none',
          scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 0.5 },
        });
      }
      if (heroSharkEl) {
        gsap.to(heroSharkEl, {
          x: 20,
          y: -14,
          ease: 'none',
          scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 0.5 },
        });
      }
    }

    // Features: regla técnica, entrada escalonada, clip-path y paralaje sutil en escritorio.
    const isDesktop = matchMedia('(min-width: 960px)').matches;
    // En escritorio las funciones son un relato con scroll (ver Feature.astro): la captura se queda fija.
    const story = isDesktop ? document.querySelector<HTMLElement>('[data-feat-story]') : null;
    $$<HTMLElement>('[data-feature]').forEach((feat) => {
      // Con display: contents el <article> no tiene caja: el disparador es su bloque de texto.
      const trig = story ? (feat.querySelector<HTMLElement>('.feature-copy') ?? feat) : feat;
      const rule = feat.querySelector<HTMLElement>('.feature-rule');
      const items = feat.querySelectorAll('.feature-meta, .feature-title, .feature-text p, .feature-text li');
      const media = feat.querySelector<HTMLElement>('.feature-media');
      const shot = media?.querySelector<HTMLElement>('.shot');

      if (!reduced()) {
        if (rule) {
          gsap.from(rule, {
            scaleX: 0,
            duration: 0.65,
            ease: 'expo.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: trig, start: 'top 84%', once: true },
          });
        }
        if (items.length) {
          gsap.from(items, {
            opacity: 0,
            y: 16,
            duration: 0.55,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: trig, start: 'top 84%', once: true },
          });
        }
        if (shot && !story) {
          gsap.fromTo(
            shot,
            { opacity: 0, y: 24, scale: 0.96, clipPath: 'inset(7% 0% 0% 0% round 14px)' },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              clipPath: 'inset(0% 0% 0% 0% round 14px)',
              duration: 0.75,
              ease: 'power3.out',
              clearProps: 'clipPath,transform,opacity',
              scrollTrigger: { trigger: trig, start: 'top 84%', once: true },
            },
          );
        }
        if (media && isDesktop && !story) {
          gsap.fromTo(
            media,
            { y: 12 },
            {
              y: -12,
              ease: 'none',
              scrollTrigger: {
                trigger: feat,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          );
        }
      }
    });

    // Relato con scroll: la función cuyo texto cruza el centro de la pantalla enciende su captura.
    if (story) {
      const feats = $$<HTMLElement>('[data-feature]', story);
      const setActive = (idx: number) => feats.forEach((f, i) => f.toggleAttribute('data-active', i === idx));
      setActive(0);
      story.setAttribute('data-story-ready', '');
      feats.forEach((f, i) => {
        const copy = f.querySelector<HTMLElement>('.feature-copy');
        if (!copy) return;
        ScrollTrigger.create({
          trigger: copy,
          start: 'top 58%',
          end: 'bottom 58%',
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
      });
      // Con teclado: si el foco entra en una función, esa es la activa.
      const onFocus = (e: FocusEvent) => {
        const f = (e.target as Element | null)?.closest<HTMLElement>('[data-feature]');
        const i = f ? feats.indexOf(f) : -1;
        if (i >= 0) setActive(i);
      };
      story.addEventListener('focusin', onFocus);
      cleanups.push(() => {
        story.removeEventListener('focusin', onFocus);
        story.removeAttribute('data-story-ready');
        feats.forEach((f) => f.removeAttribute('data-active'));
      });
    }

    // Extras bento cascade con ScrollTrigger.batch.
    const extraCards = $$<HTMLElement>('.extras-grid .extra');
    if (!reduced() && extraCards.length) {
      gsap.set(extraCards, { opacity: 0, y: 20, scale: 0.97 });
      ScrollTrigger.batch(extraCards, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }

    // Docs: línea de cabecera y revelación limpia de bloques al hacer scroll.
    const docsRule = document.querySelector<HTMLElement>('[data-docs-rule]');
    if (docsRule && !reduced()) {
      gsap.from(docsRule, { scaleX: 0, duration: 0.65, ease: 'expo.out', clearProps: 'transform' });
    }
    const proseBlocks = $$<HTMLElement>('.prose h2, .prose .mk-code-block, .prose table');
    if (proseBlocks.length && !reduced()) {
      ScrollTrigger.batch(proseBlocks, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            opacity: 0,
            y: 14,
            duration: 0.45,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }

    // Barra de progreso de lectura con aleta dorsal en la cabecera.
    if (headerProgress && progressFill) {
      const hasScroll = document.documentElement.scrollHeight > window.innerHeight * 1.25;
      if (hasScroll) {
        ScrollTrigger.create({
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));
            const active = window.scrollY > 40;
            headerProgress.setAttribute('data-active', active ? 'true' : 'false');
            headerProgress.style.setProperty('--sl-scroll-p', p.toFixed(4));
            if (progressFin) {
              const trackW = headerProgress.clientWidth;
              headerProgress.style.setProperty('--sl-scroll-px', `${(p * trackW).toFixed(1)}px`);
            }
          },
        });
      } else {
        headerProgress.removeAttribute('data-active');
        headerProgress.style.setProperty('--sl-scroll-p', '0');
        headerProgress.style.setProperty('--sl-scroll-px', '0px');
      }
    }

    // Oleaje oceánico vivo: 3 capas con bucles periódicos infinitos, pausa fuera de pantalla y respuesta al puntero.
    if (!reduced()) {
      $$<HTMLElement>('[data-wave-divider]').forEach((divider) => {
        const back = divider.querySelector<SVGElement>('[data-wave-layer="back"]');
        const mid = divider.querySelector<SVGElement>('[data-wave-layer="mid"]');
        const front = divider.querySelector<SVGElement>('[data-wave-layer="front"]');
        const fin = divider.querySelector<SVGElement>('[data-wave-fin]');
        const loops: gsap.core.Animation[] = [];

        if (back) {
          loops.push(
            gsap.fromTo(back, { xPercent: 0 }, { xPercent: -50, duration: 22, ease: 'none', repeat: -1 }),
            gsap.fromTo(back, { y: -4 }, { y: 4, duration: 5.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
          );
        }
        if (mid) {
          loops.push(
            gsap.fromTo(mid, { xPercent: -50 }, { xPercent: 0, duration: 16, ease: 'none', repeat: -1 }),
            gsap.fromTo(mid, { y: 4 }, { y: -4, duration: 4.3, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
          );
        }
        if (front) {
          loops.push(
            gsap.fromTo(front, { xPercent: 0 }, { xPercent: -50, duration: 11.5, ease: 'none', repeat: -1 }),
            gsap.fromTo(front, { y: -3 }, { y: 3, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
          );
        }
        if (fin) {
          loops.push(
            gsap.fromTo(fin, { x: -36 }, { x: 140, duration: 18, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
            gsap.fromTo(fin, { y: -5, rotation: -5 }, { y: 5, rotation: 5, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
          );
        }

        if (loops.length && 'IntersectionObserver' in window) {
          const io = new IntersectionObserver(
            (entries) => {
              const vis = entries.some((e) => e.isIntersecting);
              loops.forEach((a) => (vis ? a.play() : a.pause()));
            },
            { rootMargin: '120px 0px' },
          );
          io.observe(divider);
          observe(io);
        }

        if (fineHover() && loops.length) {
          const setRate = (rate: number) => loops.forEach((a) => gsap.to(a, { timeScale: rate, duration: 0.45, ease: 'power2.out' }));
          const onEnter = () => setRate(1.55);
          const onLeave = () => setRate(1);
          divider.addEventListener('pointerenter', onEnter);
          divider.addEventListener('pointerleave', onLeave);
          cleanups.push(() => {
            divider.removeEventListener('pointerenter', onEnter);
            divider.removeEventListener('pointerleave', onLeave);
          });
        }

        if (loops.length) {
          let decayTimer = 0;
          ScrollTrigger.create({
            trigger: divider,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (self) => {
              const surge = Math.min(2.6, 1 + Math.abs(self.getVelocity()) / 1500);
              loops.forEach((a) => gsap.to(a, { timeScale: surge, duration: 0.25, ease: 'power2.out', overwrite: true }));
              window.clearTimeout(decayTimer);
              decayTimer = window.setTimeout(() => {
                loops.forEach((a) => gsap.to(a, { timeScale: 1, duration: 0.65, ease: 'power2.out', overwrite: true }));
              }, 160);
            },
          });
          cleanups.push(() => window.clearTimeout(decayTimer));
        }
      });

      // Foco eléctrico móvil en la marca gigante "SELACHI" del pie (estilo sbwebdesign.ch).
      const footerEl = document.querySelector<HTMLElement>('.site-footer');
      const footerWord = footerEl?.querySelector<HTMLElement>('.footer-word');
      if (footerEl && footerWord) {
        const fwState = { x: 24, y: 52 };
        const applyFw = () => {
          footerWord.style.setProperty('--fw-x', `${fwState.x.toFixed(1)}%`);
          footerWord.style.setProperty('--fw-y', `${fwState.y.toFixed(1)}%`);
        };
        const idleTween = gsap.to(fwState, {
          x: 78,
          duration: 7,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          onUpdate: applyFw,
        });
        if (fineHover()) {
          let moveTween: gsap.core.Tween | null = null;
          const onFooterMove = (e: PointerEvent) => {
            if (e.pointerType === 'touch') return;
            idleTween.pause();
            const r = footerEl.getBoundingClientRect();
            const px = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
            const py = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
            moveTween?.kill();
            moveTween = gsap.to(fwState, { x: px, y: py, duration: 0.45, ease: 'power3.out', onUpdate: applyFw });
          };
          const onFooterLeave = () => {
            moveTween?.kill();
            idleTween.resume();
          };
          footerEl.addEventListener('pointermove', onFooterMove);
          footerEl.addEventListener('pointerleave', onFooterLeave);
          cleanups.push(() => {
            moveTween?.kill();
            footerEl.removeEventListener('pointermove', onFooterMove);
            footerEl.removeEventListener('pointerleave', onFooterLeave);
          });
        }
      }

      $$<HTMLElement>('[data-cta-wave]').forEach((wrap) => {
        const back = wrap.querySelector<SVGElement>('[data-cta-wave-back]');
        const front = wrap.querySelector<SVGElement>('[data-cta-wave-front]');
        const loops: gsap.core.Animation[] = [];
        if (back) loops.push(gsap.fromTo(back, { xPercent: -50 }, { xPercent: 0, duration: 19, ease: 'none', repeat: -1 }));
        if (front) loops.push(gsap.fromTo(front, { xPercent: 0 }, { xPercent: -50, duration: 13.5, ease: 'none', repeat: -1 }));
        if (loops.length && 'IntersectionObserver' in window) {
          const io = new IntersectionObserver(
            (entries) => {
              const vis = entries.some((e) => e.isIntersecting);
              loops.forEach((a) => (vis ? a.play() : a.pause()));
            },
            { rootMargin: '120px 0px' },
          );
          io.observe(wrap);
          observe(io);
        }
      });
    }

    // Inclinación táctil sutil en capturas (estilo estudio suizo, solo puntero fino en escritorio).
    if (!reduced() && fineHover()) {
      $$<HTMLElement>('.hero-stage .shot, .feature-media .shot').forEach((shotEl) => {
        gsap.set(shotEl, { transformPerspective: 1200 });
        const rxTo = gsap.quickTo(shotEl, 'rotateX', { duration: 0.45, ease: 'power3.out' });
        const ryTo = gsap.quickTo(shotEl, 'rotateY', { duration: 0.45, ease: 'power3.out' });
        const onMove = (e: PointerEvent) => {
          if (e.pointerType === 'touch') return;
          const r = shotEl.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;
          const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
          rxTo(-ny * 1.6);
          ryTo(nx * 1.8);
        };
        const onLeave = () => {
          rxTo(0);
          ryTo(0);
        };
        shotEl.addEventListener('pointermove', onMove);
        shotEl.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          shotEl.removeEventListener('pointermove', onMove);
          shotEl.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // Tirón magnético sutil en los botones primarios (solo puntero fino + sin reduced-motion).
    if (!reduced() && fineHover()) {
      $$<HTMLElement>('.btn-action, .mk-button--roll, .footer-top').forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
        const onMove = (e: PointerEvent) => {
          if (e.pointerType === 'touch') return;
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
          const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
          xTo(Math.max(-1, Math.min(1, dx)) * 5);
          yTo(Math.max(-1, Math.min(1, dy)) * 3);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };
        btn.addEventListener('pointermove', onMove);
        btn.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
        });
      });
    }
  });
  cleanups.push(() => {
    gsapCtx.revert();
    if (headerProgress) {
      headerProgress.removeAttribute('data-active');
      headerProgress.style.setProperty('--sl-scroll-p', '0');
      headerProgress.style.setProperty('--sl-scroll-px', '0px');
    }
  });

  // Suscripción a cambios de idioma: re-aplica traducciones, recetas de texto, cifras y stat-cards.
  cleanups.push(
    onLangChange((lang) => {
      const hadHeroWeight = Boolean(heroWeight);
      heroWeight?.destroy();
      heroWeight = null;
      if (heroMask) {
        heroMask.destroy();
        heroMask = null;
      }
      applyDomTranslations(lang);
      applyDocMeta(lang);
      breadcrumbs.forEach(({ inst, items }) => inst.setItems(items[lang]));
      if (heroTitle && !reduced()) {
        blurIn(heroTitle, { from: 'soft', duration: 0.35 });
      }
      if (hadHeroWeight) mountHeroWeight();
      if (slotCap) {
        const nextCap = UI_TEXT[lang][`showcase.cap.${currentCapId}`];
        if (nextCap) slotCap.set(nextCap);
      }
      wordsItems.forEach(({ el, key, inst }) => {
        const nextText = UI_TEXT[lang][key];
        if (nextText !== undefined) {
          inst.replace(() => {
            el.textContent = nextText;
          });
        }
      });
      fillItems.forEach((item) => mountFillItem(item, lang));
      weightItems.forEach((item) => mountWeightItem(item, lang));
      const perfDict = PERF_I18N[lang];
      statCards.forEach(({ id, unit, instance }) => {
        instance.update({
          label: perfDict.stats[id].short,
          comparison: perfDict.comparison,
          format: (v) => formatStatValue(lang, unit, v),
        });
      });
      const locale = lang === 'en' ? 'en-US' : 'es';
      $$<HTMLElement>('[data-perf] [data-count]').forEach((n) => {
        const dec = Number(n.dataset.decimals ?? 0);
        n.textContent = nf(locale, dec).format(Number(n.dataset.count));
      });
    }),
  );

  // Scroll Island en escritorio (sigue las secciones h2).
  if (matchMedia('(min-width: 900px) and (pointer: fine)').matches) {
    later(() => keep(createScrollIsland(document.documentElement, { sections: 'main h2', persistent: false })));
  }

  // Índice de la página en docs: marca la sección visible.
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

  let alive = true;
  cleanups.push(() => {
    alive = false;
  });
  document.fonts?.ready.then(() => {
    if (alive) ScrollTrigger.refresh();
  });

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
  mountSmoothScroll();
  refreshSmoothScroll();
  cleanups = mountPage();
});
document.addEventListener('astro:before-swap', unmount);
