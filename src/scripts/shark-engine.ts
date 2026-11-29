import { clearStyles, damp, gsap, registerMotion, whileVisible } from '@yewdiel21/motion-kit';
import { getLang, onLangChange, SHARK_TELEMETRY } from '../lib/i18n';

registerMotion();

const SVG_W = 540;
const SVG_H = 300;
const MAX_COL = 34;
const EYE_CX = 465;
const EYE_CY = 155;

const ZONE_AMP: Record<string, number> = {
  tail: 4.8,
  peduncle: 2.6,
  body: 1.5,
  fin: 1.2,
  gills: 1.0,
  head: 0.9,
};

interface BarMeta {
  el: SVGRectElement;
  col: number;
  zone: string;
  cx: number;
  cy: number;
  tone: string;
}

interface SonarPulse {
  active: boolean;
  originCol: number;
  radius: number;
  strength: number;
}

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const supportsFineHover = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const clampNum = (v: number, min: number, max: number): number => (v < min ? min : v > max ? max : v);

function parseBars(svg: SVGSVGElement): BarMeta[] {
  return Array.from(svg.querySelectorAll<SVGRectElement>('rect[data-col]')).map((el) => ({
    el,
    col: Number(el.dataset.col ?? 0),
    zone: el.dataset.zone ?? 'body',
    cx: Number(el.dataset.x ?? 0) + 5,
    cy: Number(el.dataset.y ?? 0) + Number(el.dataset.h ?? 0) * 0.5,
    tone: el.dataset.tone ?? 'w',
  }));
}

/**
 * Acento extra de una barra (en puntos de %), sobre el degradado de reposo que pinta el CSS
 * (`--m0` en Shark.astro). Solo escribe cuando el cambio se nota, para no tocar el estilo cada frame.
 */
function applyBarMix(el: SVGRectElement, mix: number, last: Float32Array, i: number): void {
  const v = clampNum(mix, 0, 70);
  if (Math.abs(v - last[i]) < 0.4) return;
  last[i] = v;
  if (v < 0.4) el.style.removeProperty('--mr');
  else el.style.setProperty('--mr', v.toFixed(1));
}

function clearBarMix(rects: SVGRectElement[]): void {
  for (const r of rects) r.style.removeProperty('--mr');
}

/** Ola de color que recorre el tiburón de cola a cabeza (0..1 en la columna `col`). */
function rippleAt(col: number, elapsed: number, speed: number): number {
  const span = MAX_COL + 16;
  const pos = ((elapsed * speed) % span) - 8;
  const d = col - pos;
  return Math.exp(-(d * d) / (2 * 3.4 * 3.4));
}

/**
 * Monta la física GSAP, el campo magnético del cursor, el sonar interactivo
 * y la telemetría bilingüe sobre el tiburón principal del hero.
 */
export function mountHeroShark(container: HTMLElement): () => void {
  const svg = container.querySelector<SVGSVGElement>('.shark--hero');
  if (!svg) return () => {};

  const bars = parseBars(svg);
  const rects = bars.map((b) => b.el);
  const eye = svg.querySelector<SVGCircleElement>('.shark-eye');
  const sonarRing = svg.querySelector<SVGCircleElement>('.shark-sonar-ring');
  const telemetryEl = container.querySelector<HTMLElement>('[data-shark-telemetry]');
  const pingBtn = container.querySelector<HTMLElement>('[data-shark-ping-btn]');
  const interactiveCanvas =
    container.querySelector<HTMLElement>('.hero-shark-canvas') ?? (svg as unknown as HTMLElement);

  let disposed = false;
  let telemetryIndex = 0;

  const getLines = () => SHARK_TELEMETRY[getLang()];

  const setTelemetryText = (animate: boolean) => {
    if (!telemetryEl || disposed) return;
    const lines = getLines();
    const text = lines[telemetryIndex % lines.length] ?? '';
    if (!animate || prefersReducedMotion()) {
      telemetryEl.textContent = text;
      return;
    }
    gsap.killTweensOf(telemetryEl);
    gsap.to(telemetryEl, {
      opacity: 0,
      y: -4,
      duration: 0.12,
      ease: 'power2.in',
      onComplete: () => {
        if (disposed) return;
        telemetryEl.textContent = text;
        gsap.fromTo(
          telemetryEl,
          { opacity: 0, y: 4 },
          { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out', clearProps: 'transform' }
        );
      },
    });
  };

  setTelemetryText(false);
  const unsubLang = onLangChange(() => setTelemetryText(false));

  if (prefersReducedMotion()) {
    clearStyles(rects, ['transform', 'fill', 'opacity']);
    if (eye) clearStyles([eye], ['transform', 'opacity']);
    if (sonarRing) clearStyles([sonarRing], ['opacity']);

    const cycleReduced = () => {
      const lines = getLines();
      telemetryIndex = (telemetryIndex + 1) % lines.length;
      setTelemetryText(false);
    };

    const onCanvasClick = (e: MouseEvent) => {
      if (pingBtn && pingBtn !== interactiveCanvas && e.target instanceof Node && pingBtn.contains(e.target)) {
        return;
      }
      cycleReduced();
    };

    const onCanvasKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (pingBtn && pingBtn !== interactiveCanvas && e.target instanceof Node && pingBtn.contains(e.target)) {
        return;
      }
      e.preventDefault();
      cycleReduced();
    };

    const onBtnClick = (e: MouseEvent) => {
      e.stopPropagation();
      cycleReduced();
    };

    const onExternalPing = (e: Event) => {
      const detail = (e as CustomEvent<{ col?: number; label?: string }>).detail;
      if (!detail?.label) cycleReduced();
    };

    interactiveCanvas.addEventListener('click', onCanvasClick);
    interactiveCanvas.addEventListener('keydown', onCanvasKey);
    if (pingBtn && pingBtn !== interactiveCanvas) {
      pingBtn.addEventListener('click', onBtnClick);
    }
    window.addEventListener('selachi:shark-ping', onExternalPing);

    return () => {
      if (disposed) return;
      disposed = true;
      unsubLang();
      interactiveCanvas.removeEventListener('click', onCanvasClick);
      interactiveCanvas.removeEventListener('keydown', onCanvasKey);
      if (pingBtn && pingBtn !== interactiveCanvas) {
        pingBtn.removeEventListener('click', onBtnClick);
      }
      window.removeEventListener('selachi:shark-ping', onExternalPing);
    };
  }

  let entranceDone = false;
  const enterState = { p: 0 };
  const easeOutExpo = (t: number): number => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

  // Inicia oculto de forma limpia sin inyectar atributos SVG transform="matrix(...)" de GSAP.
  for (let i = 0; i < rects.length; i++) {
    rects[i].style.opacity = '0';
    rects[i].style.transform = 'scaleY(0.15)';
  }
  if (eye) eye.style.opacity = '0';

  const entranceTween = gsap.to(enterState, {
    p: 1,
    duration: 0.62,
    ease: 'none',
    onComplete: () => {
      if (disposed) return;
      entranceDone = true;
      clearStyles(rects, ['opacity']);
      if (eye) eye.style.opacity = '';
    },
  });

  const yCurr = new Float32Array(bars.length);
  const scaleCurr = new Float32Array(bars.length);
  const glowCurr = new Float32Array(bars.length);
  const mixLast = new Float32Array(bars.length).fill(-1);
  scaleCurr.fill(1);

  let elapsed = 0;
  let rippleClock = 0;
  let scrollBoost = 0;
  let lastScrollY = window.scrollY;
  let pointerActive = false;
  let ptrX = EYE_CX;
  let ptrY = EYE_CY;
  let eyeX = 0;
  let eyeY = 0;

  const pulse: SonarPulse = {
    active: false,
    originCol: 30,
    radius: 0,
    strength: 0,
  };

  const triggerSonar = (originCol = 30, cycleTelemetry = true) => {
    if (disposed) return;

    if (!entranceDone) {
      entranceTween.progress(1);
      enterState.p = 1;
      entranceDone = true;
      clearStyles(rects, ['opacity']);
      if (eye) eye.style.opacity = '';
    }

    pulse.active = true;
    pulse.originCol = clampNum(Math.round(originCol), 0, MAX_COL);
    pulse.radius = 0;
    pulse.strength = 1;

    if (sonarRing) {
      gsap.killTweensOf(sonarRing);
      gsap.fromTo(
        sonarRing,
        { attr: { r: 6 }, opacity: 0.85 },
        { attr: { r: 120 }, opacity: 0, duration: 0.9, ease: 'power2.out' }
      );
    }

    if (eye) {
      gsap.killTweensOf(eye);
      gsap.fromTo(
        eye,
        { attr: { r: 4.4 }, opacity: 1 },
        { attr: { r: 2.7 }, opacity: 0.72, duration: 0.55, ease: 'power2.out', clearProps: 'opacity' }
      );
    }

    if (cycleTelemetry) {
      const lines = getLines();
      telemetryIndex = (telemetryIndex + 1) % lines.length;
      setTelemetryText(true);
    }
  };

  const onScroll = () => {
    const y = window.scrollY;
    scrollBoost = Math.min(1, scrollBoost + Math.abs(y - lastScrollY) / 220);
    lastScrollY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  const stopLoop = whileVisible(svg, (dt) => {
    if (disposed) return;
    const dtSec = dt / 60;
    elapsed += dtSec;
    scrollBoost = damp(scrollBoost, 0, 0.05, dt);
    // El oleaje de color acelera un poco al hacer scroll y vuelve solo a su ritmo.
    rippleClock += dtSec * (1 + scrollBoost * 1.6);

    if (pulse.active) {
      pulse.radius += dtSec * 38;
      pulse.strength = Math.max(0, 1 - pulse.radius / 38);
      if (pulse.radius > 40) {
        pulse.active = false;
        pulse.strength = 0;
      }
    }

    if (eye && entranceDone) {
      const targetEyeX = pointerActive ? clampNum((ptrX - EYE_CX) / 140, -1, 1) * 1.6 : 0;
      const targetEyeY = pointerActive ? clampNum((ptrY - EYE_CY) / 90, -1, 1) * 1.6 : 0;
      eyeX = damp(eyeX, targetEyeX, 0.2, dt);
      eyeY = damp(eyeY, targetEyeY, 0.2, dt);
      eye.style.transform = `translate(${eyeX.toFixed(2)}px, ${eyeY.toFixed(2)}px)`;
    } else if (eye && !entranceDone) {
      const eyeReveal = clampNum((enterState.p - 0.55) / 0.35, 0, 1);
      eye.style.opacity = (eyeReveal * 0.72).toFixed(3);
    }

    for (let i = 0; i < bars.length; i++) {
      const b = bars[i];
      const amp = (ZONE_AMP[b.zone] ?? 1.0) * (1 + scrollBoost * 0.9);
      const phase = elapsed * 2.1 - b.col * 0.28;
      const ripple = rippleAt(b.col, rippleClock, 6.5);
      let targetY = Math.sin(phase) * amp - ripple * 1.6;
      let targetScale = b.zone === 'gills' ? 1 + Math.sin(phase + 0.6) * 0.025 : 1;
      let targetGlow = 0;

      if (pointerActive) {
        const dx = ptrX - b.cx;
        const dy = ptrY - b.cy;
        const d = Math.hypot(dx, dy);
        if (d < 78) {
          const gauss = Math.exp(-(d * d) / (42 * 42));
          targetY += -14 * gauss;
          targetScale += 0.12 * gauss;
          if (gauss > targetGlow) targetGlow = gauss;
        }
      }

      if (pulse.active) {
        const distCol = Math.abs(b.col - pulse.originCol);
        const ringDist = Math.abs(distCol - pulse.radius);
        if (ringDist < 4.5) {
          const wavefront = Math.exp(-(ringDist * ringDist) / (2.2 * 2.2)) * pulse.strength;
          targetY += -12 * wavefront;
          targetScale += 0.08 * wavefront;
          if (wavefront > targetGlow) targetGlow = wavefront;
        }
      }

      yCurr[i] = damp(yCurr[i], targetY, 0.22, dt);
      scaleCurr[i] = damp(scaleCurr[i], targetScale, 0.22, dt);
      glowCurr[i] = damp(glowCurr[i], targetGlow, 0.2, dt);

      if (!entranceDone) {
        const tCol = (enterState.p * 0.62 - b.col * 0.0085) / 0.33;
        const e = easeOutExpo(clampNum(tCol, 0, 1));
        const s = (0.15 + 0.85 * e) * scaleCurr[i];
        b.el.style.opacity = e.toFixed(3);
        b.el.style.transform = `translate3d(0, ${yCurr[i].toFixed(2)}px, 0) scaleY(${s.toFixed(4)})`;
      } else {
        b.el.style.transform = `translate3d(0, ${yCurr[i].toFixed(2)}px, 0) scaleY(${scaleCurr[i].toFixed(4)})`;
        applyBarMix(b.el, ripple * 20 + glowCurr[i] * 56, mixLast, i);
      }
    }
  });

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    ptrX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    ptrY = ((e.clientY - rect.top) / rect.height) * SVG_H;
    pointerActive = true;
  };

  const onPointerLeave = () => {
    pointerActive = false;
  };

  const onCanvasClick = (e: MouseEvent) => {
    if (pingBtn && pingBtn !== interactiveCanvas && e.target instanceof Node && pingBtn.contains(e.target)) {
      return;
    }
    let originCol = 30;
    if (e.target instanceof Element) {
      const hitRect = e.target.closest('rect[data-col]');
      if (hitRect) {
        originCol = Number(hitRect.getAttribute('data-col') ?? 30);
      } else {
        const box = svg.getBoundingClientRect();
        if (box.width > 0) {
          const vx = ((e.clientX - box.left) / box.width) * SVG_W;
          originCol = clampNum(Math.round((vx - 10) / 15), 0, MAX_COL);
        }
      }
    }
    triggerSonar(originCol, true);
  };

  const onCanvasKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (pingBtn && pingBtn !== interactiveCanvas && e.target instanceof Node && pingBtn.contains(e.target)) {
      return;
    }
    e.preventDefault();
    triggerSonar(30, true);
  };

  const onBtnClick = (e: MouseEvent) => {
    e.stopPropagation();
    triggerSonar(30, true);
  };

  const onExternalPing = (e: Event) => {
    const detail = (e as CustomEvent<{ col?: number; label?: string }>).detail;
    const col = typeof detail?.col === 'number' ? detail.col : 30;
    const cycleTelemetry = !detail?.label;
    triggerSonar(col, cycleTelemetry);
  };

  // El cursor se sigue en todo el hero: el ojo lo mira y las barras cercanas se levantan.
  const pointerZone = container.closest<HTMLElement>('[data-hero]') ?? interactiveCanvas;
  pointerZone.addEventListener('pointermove', onPointerMove);
  pointerZone.addEventListener('pointerleave', onPointerLeave);
  interactiveCanvas.addEventListener('click', onCanvasClick);
  interactiveCanvas.addEventListener('keydown', onCanvasKeyDown);
  if (pingBtn && pingBtn !== interactiveCanvas) {
    pingBtn.addEventListener('click', onBtnClick);
  }
  window.addEventListener('selachi:shark-ping', onExternalPing);

  return () => {
    if (disposed) return;
    disposed = true;
    stopLoop();
    unsubLang();
    pointerZone.removeEventListener('pointermove', onPointerMove);
    pointerZone.removeEventListener('pointerleave', onPointerLeave);
    interactiveCanvas.removeEventListener('click', onCanvasClick);
    interactiveCanvas.removeEventListener('keydown', onCanvasKeyDown);
    if (pingBtn && pingBtn !== interactiveCanvas) {
      pingBtn.removeEventListener('click', onBtnClick);
    }
    window.removeEventListener('selachi:shark-ping', onExternalPing);
    window.removeEventListener('scroll', onScroll);

    entranceTween.kill();
    gsap.killTweensOf(rects);
    if (eye) gsap.killTweensOf(eye);
    if (sonarRing) gsap.killTweensOf(sonarRing);
    if (telemetryEl) gsap.killTweensOf(telemetryEl);

    clearStyles(rects, ['transform', 'fill', 'opacity']);
    clearBarMix(rects);
    if (eye) clearStyles([eye], ['transform', 'opacity']);
    if (sonarRing) clearStyles([sonarRing], ['opacity']);
  };
}

/**
 * Monta la micro-ola de barras en la marca del encabezado al pasar el puntero.
 */
export function mountBrandShark(brandLink: HTMLElement): () => void {
  const brandRects = Array.from(
    brandLink.querySelectorAll<SVGRectElement>('.brand-mark rect, .shark--mark rect')
  );
  if (!brandRects.length) return () => {};

  let disposed = false;
  let waveTween: gsap.core.Tween | null = null;

  const onPointerEnter = () => {
    if (disposed || prefersReducedMotion() || !supportsFineHover()) return;
    waveTween?.kill();
    clearStyles(brandRects, ['fill', 'transform']);
    waveTween = gsap.to(brandRects, {
      y: -2.5,
      fill: 'var(--sl-signal)',
      duration: 0.08,
      yoyo: true,
      repeat: 1,
      ease: 'sine.inOut',
      stagger: { amount: 0.1, from: 'start' },
      onComplete: () => {
        if (!disposed) {
          clearStyles(brandRects, ['fill', 'transform']);
        }
        waveTween = null;
      },
    });
  };

  brandLink.addEventListener('pointerenter', onPointerEnter);

  return () => {
    if (disposed) return;
    disposed = true;
    brandLink.removeEventListener('pointerenter', onPointerEnter);
    waveTween?.kill();
    waveTween = null;
    gsap.killTweensOf(brandRects);
    clearStyles(brandRects, ['fill', 'transform']);
  };
}

/**
 * Monta el nado ambiental sutil en el tiburón del CTA final y dispara una ola
 * ecualizadora cian de cola a cabeza al pasar o enfocar el botón de acción.
 */
export function mountCtaShark(ctaSection: HTMLElement): () => void {
  const svg = ctaSection.querySelector<SVGSVGElement>('.shark--cta');
  if (!svg) return () => {};

  const bars = parseBars(svg);
  const rects = bars.map((b) => b.el);
  const eye = svg.querySelector<SVGCircleElement>('.shark-eye');
  const actionBtn = ctaSection.querySelector<HTMLElement>('.btn-action');

  if (prefersReducedMotion()) {
    clearStyles(rects, ['transform', 'fill', 'opacity']);
    if (eye) clearStyles([eye], ['transform', 'opacity']);
    return () => {};
  }

  let disposed = false;
  let elapsed = 0;

  const yCurr = new Float32Array(bars.length);
  const scaleCurr = new Float32Array(bars.length);
  const glowCurr = new Float32Array(bars.length);
  const mixLast = new Float32Array(bars.length).fill(-1);
  scaleCurr.fill(1);

  const eqWave = {
    active: false,
    pos: -2,
  };

  const triggerEqWave = (force = false) => {
    if (disposed) return;
    if (eqWave.active && !force && eqWave.pos < 16) return;
    eqWave.active = true;
    eqWave.pos = -2;

    if (eye) {
      gsap.killTweensOf(eye);
      gsap.fromTo(
        eye,
        { attr: { r: 3.8 }, opacity: 1 },
        { attr: { r: 2.7 }, opacity: 0.72, duration: 0.65, delay: 0.35, ease: 'power2.out', clearProps: 'opacity' }
      );
    }
  };

  const stopLoop = whileVisible(svg, (dt) => {
    if (disposed) return;
    const dtSec = dt / 60;
    elapsed += dtSec;

    if (eqWave.active) {
      eqWave.pos += dtSec * 48;
      if (eqWave.pos > MAX_COL + 5) {
        eqWave.active = false;
      }
    }

    for (let i = 0; i < bars.length; i++) {
      const b = bars[i];
      const amp = (ZONE_AMP[b.zone] ?? 1.0) * 0.62;
      const phase = elapsed * 1.85 - b.col * 0.26;
      let targetY = Math.sin(phase) * amp;
      let targetScale = b.zone === 'gills' ? 1 + Math.sin(phase + 0.6) * 0.018 : 1;
      let targetGlow = 0;

      if (eqWave.active) {
        const dist = b.col - eqWave.pos;
        const absDist = Math.abs(dist);
        if (absDist < 5) {
          const ridge = Math.exp(-(absDist * absDist) / (2.3 * 2.3));
          targetY += -8.5 * ridge;
          targetScale += 0.08 * ridge;
          targetGlow = ridge * 0.92;
        }
      }

      yCurr[i] = damp(yCurr[i], targetY, 0.2, dt);
      scaleCurr[i] = damp(scaleCurr[i], targetScale, 0.2, dt);
      glowCurr[i] = damp(glowCurr[i], targetGlow, 0.22, dt);

      b.el.style.transform = `translate3d(0, ${yCurr[i].toFixed(2)}px, 0) scaleY(${scaleCurr[i].toFixed(4)})`;
      applyBarMix(b.el, rippleAt(b.col, elapsed, 5) * 14 + glowCurr[i] * 52, mixLast, i);
    }
  });

  const onSectionEnter = () => {
    if (supportsFineHover()) triggerEqWave(true);
  };
  const onActionEnter = () => {
    if (supportsFineHover()) triggerEqWave(false);
  };
  const onActionFocus = () => {
    triggerEqWave(true);
  };

  ctaSection.addEventListener('pointerenter', onSectionEnter);
  actionBtn?.addEventListener('pointerenter', onActionEnter);
  actionBtn?.addEventListener('focusin', onActionFocus);

  return () => {
    if (disposed) return;
    disposed = true;
    stopLoop();
    ctaSection.removeEventListener('pointerenter', onSectionEnter);
    actionBtn?.removeEventListener('pointerenter', onActionEnter);
    actionBtn?.removeEventListener('focusin', onActionFocus);

    if (eye) gsap.killTweensOf(eye);
    gsap.killTweensOf(rects);
    clearStyles(rects, ['transform', 'fill', 'opacity']);
    clearBarMix(rects);
    if (eye) clearStyles([eye], ['transform', 'opacity']);
  };
}
