import { damp, gsap, registerMotion, ScrollTrigger, whileVisible } from '@yewdiel21/motion-kit';

registerMotion();
gsap.registerPlugin(ScrollTrigger);

interface SharkRect {
  x: number;
  y: number;
  w: number;
  h: number;
  t: string;
}

const CODE_STREAM =
  'fn spawn_conpty(job:&JobObject)->Result<()>{let mcp=stdio::bind(0);let wt=git::worktree("selachi");gpui::render(cx,|v|v.tokens(86).boot(236));if budget<=max{delegate(codex|gemini|opencode)}//0x00AAFF ';

const SCRAMBLE_CHARS = '01<>{}[]/#$=*+';
const WAVE_CHARS = '~-.:=^~';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Renderiza el tiburón en arte ASCII/código vivo dentro de un canvas responsivo,
 * con foco luminoso bajo el cursor, sonar al hacer clic y entrada ligada a ScrollTrigger.
 */
export function mountAsciiShark(section: HTMLElement): () => void {
  const canvas = section.querySelector<HTMLCanvasElement>('[data-ascii-shark]');
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let rects: SharkRect[] = [];
  try {
    rects = JSON.parse(canvas.dataset.sharkRects ?? '[]');
  } catch {
    rects = [];
  }
  if (!rects.length) return () => {};

  const SVG_W = 540;
  const SVG_H = 300;
  const reduced = prefersReduced();

  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let maskCanvas: HTMLCanvasElement | null = null;
  let maskW = 0;
  let maskH = 0;
  let maskData: Uint8ClampedArray | null = null;

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (box.width < 10 || box.height < 10) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cssW = Math.round(box.width);
    cssH = Math.round(box.height);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Rasteriza la silueta exacta de shark.svg a una máscara offscreen ligera.
    maskW = Math.max(120, Math.round(cssW * 0.5));
    maskH = Math.max(70, Math.round(cssH * 0.5));
    if (!maskCanvas) maskCanvas = document.createElement('canvas');
    maskCanvas.width = maskW;
    maskCanvas.height = maskH;
    const mctx = maskCanvas.getContext('2d');
    if (!mctx) return;

    mctx.clearRect(0, 0, maskW, maskH);
    const padX = maskW * 0.06;
    const padY = maskH * 0.08;
    const scale = Math.min((maskW - padX * 2) / SVG_W, (maskH - padY * 2) / SVG_H);
    const ox = (maskW - SVG_W * scale) * 0.5;
    const oy = (maskH - SVG_H * scale) * 0.44;

    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      // Codifica el tono en el canal rojo (w=255, l=210, m=175, d=145).
      const lum = r.t === 'w' ? 255 : r.t === 'l' ? 210 : r.t === 'm' ? 175 : 145;
      mctx.fillStyle = `rgb(${lum}, 255, 255)`;
      mctx.fillRect(ox + r.x * scale, oy + r.y * scale, r.w * scale + 0.6, r.h * scale + 0.6);
    }
    maskData = mctx.getImageData(0, 0, maskW, maskH).data;
  };

  let elapsed = 0;
  let ptrX = -9999;
  let ptrY = -9999;
  let smoothPtrX = -9999;
  let smoothPtrY = -9999;
  let ptrActive = false;

  let sonarActive = false;
  let sonarX = 0;
  let sonarY = 0;
  let sonarRadius = 0;
  let sonarStrength = 0;

  const scrollState = { reveal: reduced ? 1 : 0.62, xShift: reduced ? 0 : -24 };

  const drawFrame = (dt: number) => {
    if (!cssW || !cssH || !maskData) return;
    const dtSec = dt / 60;
    if (!reduced) {
      elapsed += dtSec;
      if (sonarActive) {
        sonarRadius += dtSec * Math.max(cssW, 600) * 0.85;
        sonarStrength = Math.max(0, 1 - sonarRadius / (cssW * 0.72));
        if (sonarStrength <= 0) sonarActive = false;
      }
      if (ptrActive) {
        smoothPtrX = smoothPtrX < -1000 ? ptrX : damp(smoothPtrX, ptrX, 0.22, dt);
        smoothPtrY = smoothPtrY < -1000 ? ptrY : damp(smoothPtrY, ptrY, 0.22, dt);
      }
    }

    const isLight = document.documentElement.getAttribute('data-mk-mode') === 'light';
    ctx.clearRect(0, 0, cssW, cssH);

    const cellW = cssW < 640 ? 7.4 : 8.2;
    const cellH = cssW < 640 ? 11.5 : 13;
    const cols = Math.floor(cssW / cellW);
    const rows = Math.floor(cssH / cellH);

    ctx.font = `500 ${cssW < 640 ? 10 : 11}px "Geist Mono Variable", ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    const spotRadius = Math.min(180, cssW * 0.22);

    for (let row = 0; row < rows; row++) {
      const py = row * cellH;
      const ny = py / cssH;

      for (let col = 0; col < cols; col++) {
        const px = col * cellW;
        const nx = px / cssW;

        // Nado suave de cola a cabeza dentro de la máscara (sin salirse del área).
        const waveAmp = reduced ? 0 : (1 - nx) * 0.018;
        const swimY = reduced ? 0 : Math.sin(elapsed * 2.1 - nx * 6.5) * waveAmp;
        const sampleX = Math.round(((px - scrollState.xShift) / cssW) * maskW);
        const sampleY = Math.round((ny + swimY) * maskH);

        let inside = false;
        let toneVal = 0;
        if (sampleX >= 0 && sampleX < maskW && sampleY >= 0 && sampleY < maskH) {
          const idx = (sampleY * maskW + sampleX) * 4;
          const alpha = maskData[idx + 3];
          if (alpha > 80) {
            inside = true;
            toneVal = maskData[idx] / 255;
          }
        }

        // Olas ASCII oceánicas en la parte inferior.
        let isWave = false;
        if (!inside && ny > 0.78) {
          const waveLine =
            0.84 + Math.sin(nx * 10 + elapsed * 1.6) * 0.03 + Math.cos(nx * 19 - elapsed * 2.2) * 0.014;
          if (ny >= waveLine && ny < waveLine + 0.065) {
            isWave = true;
          }
        }

        if (!inside && !isWave) continue;

        let boost = 0;
        if (ptrActive && !reduced) {
          const d = Math.hypot(px - smoothPtrX, py - smoothPtrY);
          if (d < spotRadius) {
            boost = Math.max(boost, Math.pow(1 - d / spotRadius, 1.8));
          }
        }
        if (sonarActive && !reduced) {
          const ds = Math.abs(Math.hypot(px - sonarX, py - sonarY) - sonarRadius);
          if (ds < 42) {
            boost = Math.max(boost, (1 - ds / 42) * sonarStrength);
          }
        }

        const streamIdx = (row * 31 + col + Math.floor(elapsed * (inside ? 1.5 : 3))) % CODE_STREAM.length;
        let ch = isWave
          ? WAVE_CHARS[(col + row + Math.floor(elapsed * 4)) % WAVE_CHARS.length]
          : CODE_STREAM[streamIdx];

        if (boost > 0.42 && inside && !reduced) {
          const sIdx = Math.floor(elapsed * 18 + col * 7 + row * 13) % SCRAMBLE_CHARS.length;
          ch = SCRAMBLE_CHARS[sIdx];
        }
        if (ch === ' ') ch = ':';

        if (isWave) {
          const alpha = (0.28 + boost * 0.55) * scrollState.reveal;
          ctx.fillStyle = isLight ? `rgba(0, 94, 235, ${alpha.toFixed(3)})` : `rgba(0, 170, 255, ${alpha.toFixed(3)})`;
        } else {
          // Gradiente eléctrico vivo (#005EEB -> #00AAFF) + destello cian/blanco bajo cursor o sonar.
          const t = Math.min(1, Math.max(0, nx * 0.75 + (1 - ny) * 0.25));
          let r: number;
          let g: number;
          let b: number;
          if (isLight) {
            r = Math.round(0 + boost * 0);
            g = Math.round(78 + t * 56 + boost * 80);
            b = Math.round(205 + t * 40 + boost * 50);
          } else {
            r = Math.round(0 + boost * 190);
            g = Math.round(98 + t * 88 + boost * 130);
            b = 255;
          }
          const alpha = Math.min(1, (0.45 + toneVal * 0.45 + boost * 0.35) * scrollState.reveal);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        }

        ctx.fillText(ch, px, py);
      }
    }
  };

  resize();
  drawFrame(1);

  const ro = new ResizeObserver(() => {
    resize();
    if (reduced) drawFrame(1);
  });
  ro.observe(canvas);

  const modeObs = new MutationObserver(() => {
    if (reduced) drawFrame(1);
  });
  modeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mk-mode'] });

  let stopLoop = () => {};
  let scrollTrig: ScrollTrigger | null = null;

  if (!reduced) {
    stopLoop = whileVisible(canvas, drawFrame, '140px 0px');
    scrollTrig = ScrollTrigger.create({
      trigger: section,
      start: 'top 92%',
      end: 'top 38%',
      scrub: 0.6,
      onUpdate: (self) => {
        scrollState.reveal = 0.62 + self.progress * 0.38;
        scrollState.xShift = (1 - self.progress) * -24;
      },
    });
  }

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    ptrX = e.clientX - box.left;
    ptrY = e.clientY - box.top;
    ptrActive = true;
  };
  const onPointerLeave = () => {
    ptrActive = false;
  };
  const onClick = (e: MouseEvent) => {
    if (reduced) return;
    const box = canvas.getBoundingClientRect();
    sonarX = e.clientX - box.left;
    sonarY = e.clientY - box.top;
    sonarRadius = 0;
    sonarStrength = 1;
    sonarActive = true;
  };

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('click', onClick);

  return () => {
    stopLoop();
    scrollTrig?.kill();
    ro.disconnect();
    modeObs.disconnect();
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('click', onClick);
  };
}
