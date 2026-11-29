/**
 * Scroll suave con Lenis, sincronizado con el ticker de GSAP y ScrollTrigger.
 *
 * Solo con rueda/trackpad en puntero fino: en táctil se queda el scroll nativo, y con
 * `prefers-reduced-motion` no se monta. Vive una vez por documento (el ClientRouter de Astro
 * no recarga el script), y en cada navegación solo se recalcula la altura.
 */
import type Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@yewdiel21/motion-kit';

let lenis: Lenis | null = null;
let loading = false;

const wanted = () =>
  !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover) and (pointer: fine)').matches;

const tick = (time: number) => lenis?.raf(time * 1000);

export function mountSmoothScroll(): void {
  if (lenis || loading || !wanted()) return;
  loading = true;
  // Lenis (~6 kB gzip) llega en su propio chunk, fuera de la ruta crítica del primer pintado.
  void import('lenis').then(({ default: LenisCtor }) => {
    loading = false;
    if (lenis || !wanted()) return;
    start(LenisCtor);
  });
}

function start(LenisCtor: typeof Lenis): void {
  lenis = new LenisCtor({
    lerp: 0.12,
    wheelMultiplier: 1,
    // Las anclas (/#funciones…) las resuelve el ClientRouter de Astro con scroll nativo
    // (respeta scroll-padding-top); Lenis solo se sincroniza con la nueva posición.
    anchors: false,
    // Paneles con scroll propio (paleta Ctrl+K, árbol de la documentación, visor de capturas) siguen siendo nativos.
    allowNestedScroll: true,
    // Si un diálogo bloquea el scroll del documento (overflow: hidden), Lenis se detiene solo.
    autoToggle: true,
    stopInertiaOnNavigate: true,
    autoRaf: false,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);

  // Si el usuario activa "reducir movimiento" con la página abierta, vuelve al scroll nativo.
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
    if (e.matches) destroySmoothScroll();
  });
}

function destroySmoothScroll(): void {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
}

/** Tras cambiar de página: nueva altura del documento, sin inercia arrastrada. */
export function refreshSmoothScroll(): void {
  if (!lenis) return;
  lenis.resize();
}

/** Desplaza a una posición respetando el scroll suave si está activo. */
export function smoothScrollTo(top: number): void {
  if (lenis) {
    lenis.scrollTo(top, { duration: 1.1 });
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}
