/**
 * Isla React: los seis pasos de una delegación.
 * Pestañas = control `.mk-segmented` + receta `tabs` de motion-kit (`useTabs`: el indicador se desliza,
 * flechas/Inicio/Fin). Barra de progreso de 6 nodos con haz GSAP (`[data-flow-beam]`), tira de control
 * compacta con auto-recorrido (3,6 s) y ejemplo montado con `createCodeBlock` tras hidratar.
 */
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useTabs } from '@yewdiel21/motion-kit/react';
import { blurIn, createCodeBlock } from '@yewdiel21/motion-kit';
import '@yewdiel21/motion-kit/css/recipes/tabs';
import { HARNESS_STEPS, HARNESS_UI, getLang, onLangChange, type Lang } from '../lib/i18n';
import './HarnessFlow.css';

const AUTO_WALK_MS = 3600;

export default function HarnessFlow() {
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLSpanElement>(null);
  const walkBarRef = useRef<HTMLSpanElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const autoTickRef = useRef(false);

  const [lang, setLang] = useState<Lang>('es');
  const [index, setIndex] = useState(0);
  const [autoWalk, setAutoWalk] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const indexRef = useRef(index);
  indexRef.current = index;

  useEffect(() => {
    setLang(getLang());
    return onLangChange(setLang);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setAutoWalk(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const steps = HARNESS_STEPS[lang];
  const ui = HARNESS_UI[lang];

  useTabs(
    listRef,
    {
      onSelect: (i) => {
        if (!autoTickRef.current) setAutoWalk(false);
        setIndex(i);
      },
    },
    [lang],
  );

  const selectTab = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, nextIdx));
    const tabBtn = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-mk-tab]')[clamped];
    if (tabBtn) {
      tabBtn.click();
    } else {
      setIndex(clamped);
    }
  };

  const handleManualSelect = (nextIdx: number) => {
    setAutoWalk(false);
    selectTab(nextIdx);
  };

  const toggleAutoWalk = () => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setAutoWalk(false);
      return;
    }
    setAutoWalk((prev) => !prev);
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const panel = panelRef.current;
    if (!panel) return;
    const tween = blurIn(Array.from(panel.querySelectorAll('.flow-copy > *, .flow-code')), {
      from: 'soft',
      stagger: 0.04,
      duration: 0.45,
    });
    return () => {
      tween?.kill();
    };
  }, [index]);

  useEffect(() => {
    const beam = beamRef.current;
    if (!beam) return;
    const ratio = steps.length > 1 ? index / (steps.length - 1) : 0;
    const isReduced =
      reducedMotion ||
      (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (isReduced) {
      gsap.killTweensOf(beam);
      gsap.set(beam, { scaleX: ratio });
      return;
    }

    const tween = gsap.to(beam, {
      scaleX: ratio,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    return () => {
      tween.kill();
    };
  }, [index, steps.length, reducedMotion]);

  useEffect(() => {
    if (!autoWalk || reducedMotion) return;
    const id = window.setInterval(() => {
      const next = (indexRef.current + 1) % steps.length;
      autoTickRef.current = true;
      selectTab(next);
      autoTickRef.current = false;
    }, AUTO_WALK_MS);
    return () => window.clearInterval(id);
  }, [autoWalk, reducedMotion, steps.length]);

  useEffect(() => {
    const bar = walkBarRef.current;
    if (!bar) return;
    gsap.killTweensOf(bar);
    if (!autoWalk || reducedMotion) {
      gsap.set(bar, { scaleX: 0 });
      return;
    }
    const tween = gsap.fromTo(
      bar,
      { scaleX: 0 },
      { scaleX: 1, duration: AUTO_WALK_MS / 1000, ease: 'none' },
    );
    return () => {
      tween.kill();
    };
  }, [autoWalk, index, reducedMotion]);

  const step = steps[index]!;
  const codeLang = step.code.lang === 'powershell' ? 'shell' : step.code.lang;

  useEffect(() => {
    const block = createCodeBlock(codeRef.current, {
      language: codeLang,
      highlight: codeLang !== 'toml' && codeLang !== 'text',
      copyLabel: ui.copyLabel,
      copiedLabel: ui.copiedLabel,
      errorLabel: ui.errorLabel,
    });
    return () => block.destroy();
  }, [step.id, codeLang, lang, ui.copyLabel, ui.copiedLabel, ui.errorLabel]);

  const stepCounter = `${String(index + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;

  return (
    <div className="flow">
      <div ref={listRef} className="mk-segmented flow-list" data-mk="tabs" role="tablist" aria-label={ui.tablistLabel}>
        {steps.map((s, i) => (
          <button
            key={s.id}
            type="button"
            id={`flow-tab-${s.id}`}
            data-mk-tab=""
            role="tab"
            aria-selected={i === index}
            aria-controls="flow-panel"
            tabIndex={i === index ? 0 : -1}
          >
            <span className="flow-num" aria-hidden="true">
              {i + 1}
            </span>
            {s.node}
          </button>
        ))}
        <span data-mk-indicator="" />
      </div>

      <div className="flow-track" role="group" aria-label={ui.tablistLabel}>
        <span className="flow-track-rail" aria-hidden="true">
          <span ref={beamRef} className="flow-track-beam" data-flow-beam="" />
        </span>
        <div className="flow-nodes">
          {steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="flow-node"
              data-active={i === index ? '' : undefined}
              data-done={i < index ? '' : undefined}
              aria-label={`${i + 1}. ${s.node}`}
              aria-current={i === index ? 'step' : undefined}
              title={s.node}
              onClick={() => handleManualSelect(i)}
            >
              <span className="flow-node-dot" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div ref={panelRef} id="flow-panel" role="tabpanel" aria-labelledby={`flow-tab-${step.id}`} className="flow-panel" tabIndex={0}>
        <div className="flow-controls">
          <div className="flow-controls-info">
            <span className="flow-counter">{stepCounter}</span>
            <span className="flow-meta">{step.meta}</span>
          </div>
          <div className="flow-controls-actions">
            <button
              type="button"
              className="flow-btn"
              disabled={index === 0}
              onClick={() => handleManualSelect(index - 1)}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 3.5 5.5 8 10 12.5" />
              </svg>
              <span>{ui.prev}</span>
            </button>
            <button
              type="button"
              className="flow-btn"
              disabled={index === steps.length - 1}
              onClick={() => handleManualSelect(index + 1)}
            >
              <span>{ui.next}</span>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3.5 10.5 8 6 12.5" />
              </svg>
            </button>
            <button
              type="button"
              className="flow-btn flow-btn--walk"
              aria-pressed={autoWalk}
              disabled={reducedMotion}
              onClick={toggleAutoWalk}
            >
              {autoWalk ? (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <rect x="3.5" y="3" width="3" height="10" rx="0.75" />
                  <rect x="9.5" y="3" width="3" height="10" rx="0.75" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M4.5 3.1a.6.6 0 0 1 .9-.52l7.8 4.9a.6.6 0 0 1 0 1.04l-7.8 4.9a.6.6 0 0 1-.9-.52V3.1Z" />
                </svg>
              )}
              <span>{autoWalk ? ui.pause : ui.play}</span>
              <span ref={walkBarRef} className="flow-walk-bar" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flow-copy">
          <p className="flow-who">{step.who}</p>
          <h3 className="flow-title">{step.title}</h3>
          <p className="flow-body">{step.body}</p>
          <ul className="flow-bullets">
            {step.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div className="flow-code">
          <div key={`${step.id}-${lang}`} ref={codeRef} className="mk-code-block" data-lang={codeLang}>
            <pre>
              <code>{step.code.text}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
