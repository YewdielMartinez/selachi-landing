/** Datos del sitio en un solo lugar. */

// TODO(repo): el repositorio de Selachi puede no ser público todavía. Si se renombra o se publica en
// otra cuenta, cambia estas URL aquí (todo el sitio las toma de este archivo).
export const REPO_URL = 'https://github.com/YewdielMartinez/selachi';
// TODO(releases): la página de Releases existe cuando se publique la primera versión.
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LANDING_REPO_URL = 'https://github.com/YewdielMartinez/selachi-landing';
export const MOTION_KIT_URL = 'https://motion-kit-playground.vercel.app';

export const NAV = [
  { href: '/#funciones', label: 'Funciones' },
  { href: '/#agentes', label: 'Agentes' },
  { href: '/#rendimiento', label: 'Rendimiento' },
  { href: '/docs/instalar/', label: 'Documentación' },
] as const;

/** Documentación agrupada (el orden de cada página viene de su frontmatter). */
export const DOC_GROUPS = [
  { label: 'Empezar', ids: ['instalar', 'primeros-pasos'] },
  { label: 'Guías', ids: ['agentes-y-delegacion', 'atajos', 'configuracion'] },
] as const;

/** Medidas reales (Windows, release, en reposo, misma máquina). Ver bench/ en el repo de Selachi. */
export const BENCH = {
  ram: { label: 'RAM privada en reposo', short: 'RAM en reposo', unit: 'MB', selachi: 86, wt: 90, warp: 552 },
  startup: { label: 'Arranque hasta la primera ventana', short: 'Arranque', unit: 'ms', selachi: 236, wt: 368, warp: 481 },
  cpu: { label: 'CPU en reposo (% de un núcleo)', short: 'CPU en reposo', unit: '%', selachi: 0.6, wt: 0.05, warp: 1.41 },
} as const;
