/**
 * Isla React: los seis pasos de una delegación.
 * Pestañas = control `.mk-segmented` + receta `tabs` de motion-kit (`useTabs`: el indicador se desliza,
 * flechas/Inicio/Fin). El panel entra con `blurIn` y el ejemplo se monta con `createCodeBlock` del kit (tras hidratar,
 * para que el HTML del servidor y el del cliente coincidan).
 */
import { useEffect, useRef, useState } from 'react';
import { useTabs } from '@yewdiel21/motion-kit/react';
import { blurIn, createCodeBlock } from '@yewdiel21/motion-kit';
import '@yewdiel21/motion-kit/css/recipes/tabs';
import './HarnessFlow.css';

interface Step {
  id: string;
  node: string;
  who: string;
  title: string;
  body: string;
  bullets: string[];
  code: { lang: string; text: string };
}

const STEPS: Step[] = [
  {
    id: 'orquestador',
    node: 'Orquestador',
    who: 'Claude Code, Antigravity o cualquier cliente MCP',
    title: 'Un agente pide ayuda a otro',
    body: 'Desde una sesión de Claude Code (en una pestaña o en un hilo de chat) el agente delega una subtarea como si fuera una herramienta: una segunda opinión, una revisión cruzada o trabajo mecánico en paralelo.',
    bullets: [
      'Por MCP: se registra una vez, con un botón en Ajustes → Agentes → Delegación o con un comando.',
      'Sin MCP: cualquier agente con shell puede usar el CLI selachi-agent.',
    ],
    code: { lang: 'powershell', text: 'claude mcp add -s user selachi -- "$env:LOCALAPPDATA\\Programs\\Selachi\\selachi-agent.exe" mcp' },
  },
  {
    id: 'mcp',
    node: 'Servidor MCP',
    who: 'selachi-agent mcp',
    title: 'Ocho herramientas por stdio',
    body: 'El servidor MCP solo habla por la entrada y salida estándar: no abre puertos de red. Expone herramientas tipadas para elegir agente, lanzar la tarea y recoger el resultado.',
    bullets: ['Bloqueante o con async: true y consulta posterior.', 'Un perfil con nombre puede traer agente, modelo, instrucciones y límites propios.'],
    code: { lang: 'text', text: 'list_agents · list_profiles · run_agent\nagent_status · agent_result · cancel_agent\nget_diff · apply_changes' },
  },
  {
    id: 'limites',
    node: 'Límites',
    who: 'Permisos, perfiles y presupuesto',
    title: 'El permiso del padre es el techo',
    body: 'Una delegación nunca tiene más permisos que quien la pide. Por defecto es de solo lectura y el modo Full no se puede delegar. Cada ejecución lleva timeout, presupuesto de tokens y un máximo de ejecuciones a la vez.',
    bullets: [
      'Si el uso semanal de un agente supera el umbral, run_agent lo rechaza con un motivo claro.',
      'Los prompts y resultados pasan por una redacción de secretos antes de mostrarse o guardarse.',
    ],
    code: {
      lang: 'toml',
      text: '[delegation]\nmax_permission = "accept_edits"\nmax_concurrent = 3\nmax_depth = 1        # el hijo no puede volver a delegar\ntimeout_secs = 900\ndaily_token_budget = 2000000',
    },
  },
  {
    id: 'subagente',
    node: 'Subagente',
    who: 'Codex, Gemini, OpenCode, Claude o Antigravity',
    title: 'Se ejecuta aislado y medido',
    body: 'Selachi lanza el CLI del otro agente en modo headless, dentro de un Job Object, y puede darle un worktree de git propio con un checkpoint previo para no pisar tu trabajo. Cada ejecución queda como hilo hijo del padre, con sus tokens y su coste.',
    bullets: ['Claude por stream-json, Codex por app-server, el resto por ACP.', 'Si el agente edita, lo hace en su worktree, no en tu árbol de trabajo.'],
    code: { lang: 'powershell', text: 'selachi-agent run codex --permission accept-edits --worktree "revisa los tests de auth"' },
  },
  {
    id: 'aprobaciones',
    node: 'Aprobaciones',
    who: 'Cola de atención de Selachi',
    title: 'El padre no puede aprobarse a sí mismo',
    body: 'Lo que el subagente quiere ejecutar llega a tu cola de atención. Puedes aprobar comando a comando, dejar que una lista permitida del perfil apruebe lo conocido, o desactivar las preguntas; un perfil o una ejecución solo pueden bajar ese modo, nunca subirlo.',
    bullets: [
      'Una lista fija de comandos peligrosos se deniega siempre: git push, git commit, git reset --hard, rm -rf fuera del proyecto, archivos de credenciales.',
      '«Permitir siempre en este perfil» añade el patrón a la lista del perfil.',
    ],
    code: { lang: 'toml', text: '[delegation]\napprovals = "ask"   # ask | allowlist | auto\napproval_timeout_secs = 120' },
  },
  {
    id: 'aplicar',
    node: 'Tú',
    who: 'Revisas y aplicas',
    title: 'Nada entra en tu proyecto sin tu confirmación',
    body: 'Al terminar ves el diff del worktree y el mapa de subagentes con el prompt exacto, los límites aplicados, las aprobaciones y el coste. apply_changes solo devuelve un plan: quien aplica los cambios eres tú, con vista previa.',
    bullets: ['Un plan de riesgo alto o que no aplica limpio queda bloqueado.', 'También desde el terminal: selachi-agent apply <run_id>.'],
    code: { lang: 'powershell', text: 'selachi-agent diff <run_id> --stat\nselachi-agent apply <run_id> --dry-run' },
  },
];

export default function HarnessFlow() {
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const codeRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useTabs(listRef, { onSelect: (i) => setIndex(i) });

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const panel = panelRef.current;
    if (panel) blurIn(Array.from(panel.querySelectorAll('.flow-copy > *, .flow-code')), { from: 'soft', stagger: 0.04, duration: 0.45 });
  }, [index]);

  const step = STEPS[index]!;
  const lang = step.code.lang === 'powershell' ? 'shell' : step.code.lang;

  useEffect(() => {
    const block = createCodeBlock(codeRef.current, {
      language: lang,
      highlight: lang !== 'toml' && lang !== 'text',
      copyLabel: 'Copiar',
      copiedLabel: 'Copiado',
      errorLabel: 'No se pudo copiar',
    });
    return () => block.destroy();
  }, [step.id, lang]);

  return (
    <div className="flow">
      <div ref={listRef} className="mk-segmented flow-list" data-mk="tabs" role="tablist" aria-label="Pasos de una delegación">
        {STEPS.map((s, i) => (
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

      <div ref={panelRef} id="flow-panel" role="tabpanel" aria-labelledby={`flow-tab-${step.id}`} className="flow-panel" tabIndex={0}>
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
          <div key={step.id} ref={codeRef} className="mk-code-block" data-lang={lang}>
            <pre>
              <code>{step.code.text}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
