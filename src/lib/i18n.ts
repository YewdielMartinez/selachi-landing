/**
 * Diccionario bilingüe (ES / EN) y utilidades ligeras de idioma en cliente.
 * Español es el idioma por defecto en el HTML estático; el cambio de idioma
 * actualiza el DOM en vivo sin recargar y persiste en localStorage ('selachi-lang').
 */

export type Lang = 'es' | 'en';

export const LANG_STORAGE_KEY = 'selachi-lang';

/** Script inline para <head>: aplica el idioma guardado antes del primer pintado. */
/**
 * Idioma antes del primer pintado: `data-sl-lang` en <html> (el CSS muestra solo los textos de ese idioma)
 * y, en inglés, el título y la descripción de la página desde sus <meta name="sl:*-en">. Mientras el
 * script principal traduce los textos con `data-i18n`, `data-sl-pending` los oculta (máximo 2,5 s).
 */
export const LANG_HEAD_SCRIPT = `(function(){var r=document.documentElement,l='es';try{l=localStorage.getItem('${LANG_STORAGE_KEY}');}catch(e){}if(l!=='en'){l='es';}r.lang=l;r.setAttribute('data-sl-lang',l);if(l==='en'){r.setAttribute('data-sl-pending','');setTimeout(function(){r.removeAttribute('data-sl-pending')},2500);var t=document.querySelector('meta[name="sl:title-en"]');if(t)document.title=t.content;var d=document.querySelector('meta[name="sl:desc-en"]'),m=document.querySelector('meta[name="description"]');if(d&&m)m.content=d.content;}})();`;

export interface HarnessStep {
  id: string;
  node: string;
  meta: string;
  who: string;
  title: string;
  body: string;
  bullets: string[];
  code: { lang: string; text: string };
}

export const UI_TEXT: Record<Lang, Record<string, string>> = {
  es: {
    'meta.title': 'Selachi: terminal para Windows hecha para agentes de IA',
    'meta.description':
      'Terminal nativa en Rust y GPUI para Windows: uso de tokens y coste, panel de git, chat con Claude Code, Codex, OpenCode, Gemini y Antigravity, y un harness para delegar entre agentes. Unos 86 MB de RAM en reposo.',

    'skip.link': 'Saltar al contenido',

    'nav.funciones': 'Funciones',
    'nav.agentes': 'Agentes',
    'nav.rendimiento': 'Rendimiento',
    'nav.docs': 'Documentación',
    'nav.homeLabel': 'Selachi, inicio',

    'header.search': 'Buscar',
    'header.searchLabel': 'Abrir paleta de comandos (Ctrl+K)',
    'header.download': 'Descargar',
    'header.downloadFull': 'Descargar para Windows',
    'header.menu': 'Menú',
    'header.openMenu': 'Abrir menú',
    'header.closeMenu': 'Cerrar menú',
    'header.themeLabel': 'Tema oscuro',
    'header.langLabel': 'Idioma',

    'hero.title': 'La terminal para trabajar con agentes de IA.',
    'hero.lead':
      'Selachi es una terminal nativa y ligera para Windows. Muestra cuánto gastas en tokens, el estado de tu rama y de tu PR, deja chatear con tus agentes y permite que uno delegue tareas en otro, con límites y con tu aprobación.',
    'hero.ctaPrimary': 'Descargar para Windows',
    'hero.ctaSecondary': 'Leer la documentación',
    'hero.sharkLabel': 'Tiburón interactivo de Selachi: pulsa para emitir señal de sonar',
    'hero.sharkPing': 'Sonar',

    'showcase.tablist': 'Vistas de Selachi',
    'showcase.tab.chat': 'Chat',
    'showcase.tab.usage': 'Tokens y coste',
    'showcase.tab.git': 'Git y PR',
    'showcase.tab.map': 'Mapa de subagentes',
    'showcase.cap.chat': 'Claude Code · permisos en hilo',
    'showcase.cap.usage': 'Registros locales · sin servidor',
    'showcase.cap.git': 'Diff en línea · checks de CI',
    'showcase.cap.map': 'Árbol, grafo y límites en vivo',

    'hero.scroll': 'Desliza',
    'footer.kicker': 'El código, en abierto',
    'footer.top': 'Volver arriba',
    'feat.hud': 'Función',
    'feat.short.0': 'Tokens y coste',
    'feat.short.1': 'Git y PR',
    'feat.short.2': 'Chat',
    'feat.short.3': 'Procesos',
    'feat.short.4': 'Visor',
    'feat.short.5': 'Layouts',
    'stack.label': 'Funciona con',

    'funciones.title': 'Lo que necesitas ver mientras un agente trabaja.',
    'funciones.lead':
      'Una terminal real, con ConPTY y PowerShell, más los paneles que normalmente tienes repartidos entre otras herramientas.',

    'feat.usage.title': 'Cuántos tokens y cuánto dinero, por sesión y por semana.',
    'feat.git.title': 'Tu rama, tus cambios y el estado del PR, sin salir de la terminal.',
    'feat.chat.title': 'Habla con tus agentes en hilos, o usa su CLI en la terminal.',
    'feat.procs.title': 'Quién dejó qué corriendo, y en qué puerto.',
    'feat.viewer.title': 'Lee código y revisa diffs sin abrir un IDE.',
    'feat.layout.title': 'Cinco presets y ajustes finos, en vivo.',

    'extras.title': 'Y además',
    'extras.0.tag': 'Ctrl+K',
    'extras.0.try': 'Probar Ctrl+K',
    'extras.0.t': 'Paleta de comandos',
    'extras.0.d': 'Ctrl+K: acciones, pestañas, proyectos, historial, git y presets, a dos teclas.',
    'extras.1.tag': 'OSC 133',
    'extras.1.t': 'Bloques de comando',
    'extras.1.d': 'Con la integración de shell (OSC 133) cada comando es un bloque: plegar, copiar la salida o saltar entre ellos.',
    'extras.2.tag': 'Auto-fix',
    'extras.2.t': 'Arreglar con agente',
    'extras.2.d': 'En un comando fallido, envía comando, salida, carpeta y rama a un agente.',
    'extras.3.tag': 'Cola',
    'extras.3.t': 'Cola de atención',
    'extras.3.d': 'Los agentes que esperan una respuesta o una aprobación, en cualquier pestaña, con un atajo para saltar a ellos.',
    'extras.4.tag': 'Redacción',
    'extras.4.t': 'Redacción de secretos',
    'extras.4.d': 'Oculta claves y tokens al copiar o al enviar salidas a un agente.',
    'extras.5.tag': 'Worktree',
    'extras.5.t': 'Worktrees y checkpoints',
    'extras.5.d': 'Un worktree por pestaña o hilo y un checkpoint antes de que el agente toque nada.',

    'agentes.title': 'Un agente que delega en otro, con las riendas en tu mano.',
    'agentes.lead':
      'Desde Claude Code, Antigravity o cualquier cliente MCP puedes pedir una segunda opinión a Codex, una revisión a Gemini o trabajo paralelo a OpenCode. Selachi lo lanza, lo aísla, lo mide y lo muestra. Recorre el flujo:',

    'rendimiento.title': 'Ligera por diseño, y medida.',
    'rendimiento.tableCaption': 'Comparación en la misma máquina. Menos es mejor en las tres medidas.',
    'rendimiento.colTerminal': 'Terminal',
    'rendimiento.colValue': 'Valor',
    'rendimiento.ramLabel': 'RAM privada en reposo',
    'rendimiento.startupLabel': 'Arranque hasta la primera ventana',
    'rendimiento.cpuLabel': 'CPU en reposo (% de un núcleo)',

    'race.title': 'Siente la diferencia en milisegundos',
    'race.subtitle': 'Cada barra corre en tiempo real hasta que aparece la primera ventana.',
    'race.btn': 'Simular arranque',
    'race.replay': 'Repetir',
    'race.waiting': 'En espera',
    'race.running': 'Arrancando…',

    'cta.title': 'Pruébala en Windows.',
    'cta.lead':
      'Software libre bajo licencia MIT. El instalador es por usuario y no necesita administrador. Aún no está firmado: SmartScreen puede mostrar un aviso la primera vez.',
    'cta.primary': 'Descargar desde GitHub',
    'cta.secondary': 'Primeros pasos',
    'cta.copyHint': 'Registrar servidor MCP en Claude Code:',
    'cta.copyBtn': 'Copiar',

    'footer.lead': 'Terminal nativa para Windows, hecha para trabajar con agentes de IA.',
    'footer.about': 'Software libre bajo licencia MIT. Proyecto personal de portafolio hecho con Rust y GPUI.',
    'footer.col.product': 'Producto',
    'footer.col.docs': 'Documentación',
    'footer.col.project': 'Proyecto',
    'footer.link.features': 'Funciones',
    'footer.link.delegation': 'Delegación entre agentes',
    'footer.link.perf': 'Rendimiento',
    'footer.link.downloads': 'Descargas',
    'footer.link.install': 'Instalar',
    'footer.link.quickstart': 'Primeros pasos',
    'footer.link.agents': 'Agentes y delegación',
    'footer.link.shortcuts': 'Atajos',
    'footer.link.config': 'Configuración',
    'footer.link.repo': 'Código de Selachi',
    'footer.link.webRepo': 'Código de esta web',
    'footer.link.issues': 'Reportar un problema',
    'footer.note': '© 2026 YewdielMartinez · Web hecha con Astro y motion-kit.',

    'shot.zoom': 'Ampliar',
    'shot.close': 'Cerrar',
    'shot.prev': 'Anterior',
    'shot.next': 'Siguiente',
    'shot.dialog': 'Captura ampliada',

    'cmd.placeholder': 'Ir a una sección, guía o acción…',
    'cmd.empty': 'Sin coincidencias',
    'cmd.label': 'Paleta de comandos',
    'cmd.results': 'Resultados',

    'toast.copied': 'Comando copiado al portapapeles',
    'toast.copyError': 'No se pudo copiar el comando',
    'toast.sonar': 'Sonar del tiburón emitido',
    'toast.themeDark': 'Tema oscuro activado',
    'toast.themeLight': 'Tema claro activado',
    'toast.langChanged': 'Idioma cambiado a español',

    'docs.home': 'Inicio',
    'docs.docs': 'Documentación',
    'docs.prev': 'Anterior',
    'docs.next': 'Siguiente',
    'docs.toc': 'En esta página',
    'docs.label': 'Documentación',
    'docs.breadcrumb': 'Ruta de navegación',
    'docs.pager': 'Anterior y siguiente',
    'docs.backTop': 'Volver arriba ↑',
    'ascii.hint': 'Mueve el cursor o pulsa sobre el tiburón',
    'ascii.top': 'Volver arriba ↑',
  },
  en: {
    'meta.title': 'Selachi: native Windows terminal built for AI agents',
    'meta.description':
      'Native Rust and GPUI terminal for Windows: token and cost tracking, git panel, chat with Claude Code, Codex, OpenCode, Gemini and Antigravity, and a subagent delegation harness. ~86 MB idle RAM.',

    'skip.link': 'Skip to content',

    'nav.funciones': 'Features',
    'nav.agentes': 'Agents',
    'nav.rendimiento': 'Performance',
    'nav.docs': 'Docs',
    'nav.homeLabel': 'Selachi, home',

    'header.search': 'Search',
    'header.searchLabel': 'Open command palette (Ctrl+K)',
    'header.download': 'Download',
    'header.downloadFull': 'Download for Windows',
    'header.menu': 'Menu',
    'header.openMenu': 'Open menu',
    'header.closeMenu': 'Close menu',
    'header.themeLabel': 'Dark theme',
    'header.langLabel': 'Language',

    'hero.title': 'The terminal built for working with AI agents.',
    'hero.lead':
      'Selachi is a fast, native terminal for Windows. It tracks your token spend, keeps your branch and PR status in view, lets you chat with your agents, and enables controlled delegation between agents with your approval.',
    'hero.ctaPrimary': 'Download for Windows',
    'hero.ctaSecondary': 'Read the docs',
    'hero.sharkLabel': 'Interactive Selachi shark: click or press Enter to emit a sonar ping',
    'hero.sharkPing': 'Sonar',

    'showcase.tablist': 'Selachi views',
    'showcase.tab.chat': 'Chat',
    'showcase.tab.usage': 'Tokens & cost',
    'showcase.tab.git': 'Git & PR',
    'showcase.tab.map': 'Subagent map',
    'showcase.cap.chat': 'Claude Code · inline approvals',
    'showcase.cap.usage': 'Local logs · zero servers',
    'showcase.cap.git': 'Inline diff · CI checks',
    'showcase.cap.map': 'Tree, graph & live limits',

    'hero.scroll': 'Scroll',
    'footer.kicker': 'The code, in the open',
    'footer.top': 'Back to top',
    'feat.hud': 'Feature',
    'feat.short.0': 'Tokens & cost',
    'feat.short.1': 'Git & PRs',
    'feat.short.2': 'Chat',
    'feat.short.3': 'Processes',
    'feat.short.4': 'Viewer',
    'feat.short.5': 'Layouts',
    'stack.label': 'Works with',

    'funciones.title': 'Everything you need to see while an agent works.',
    'funciones.lead':
      'A real terminal powered by ConPTY and PowerShell, paired with the panels you usually keep scattered across separate tools.',

    'feat.usage.title': 'How many tokens and how much cost, per session and per week.',
    'feat.git.title': 'Your branch, changes, and PR status without leaving the terminal.',
    'feat.chat.title': 'Talk to your agents in threads, or run their CLI right in the shell.',
    'feat.procs.title': 'Who left what running, and on which port.',
    'feat.viewer.title': 'Read code and review diffs without opening an IDE.',
    'feat.layout.title': 'Five presets and fine-grained layout controls, live.',

    'extras.title': 'And also',
    'extras.0.tag': 'Ctrl+K',
    'extras.0.try': 'Try Ctrl+K',
    'extras.0.t': 'Command palette',
    'extras.0.d': 'Ctrl+K: actions, tabs, projects, history, git and presets, two keystrokes away.',
    'extras.1.tag': 'OSC 133',
    'extras.1.t': 'Command blocks',
    'extras.1.d': 'With shell integration (OSC 133), every command is a block: fold, copy output, or jump between commands.',
    'extras.2.tag': 'Auto-fix',
    'extras.2.t': 'Fix with agent',
    'extras.2.d': 'On a failed command, send the command, output, working directory and branch straight to an agent.',
    'extras.3.tag': 'Queue',
    'extras.3.t': 'Attention queue',
    'extras.3.d': 'Agents waiting for a reply or approval across any tab, with a shortcut to jump right to them.',
    'extras.4.tag': 'Redaction',
    'extras.4.t': 'Secret redaction',
    'extras.4.d': 'Masks API keys and tokens when copying or forwarding terminal output to an agent.',
    'extras.5.tag': 'Worktree',
    'extras.5.t': 'Worktrees & checkpoints',
    'extras.5.d': 'One git worktree per tab or thread, plus an automatic checkpoint before an agent touches anything.',

    'agentes.title': 'One agent delegating to another, with you holding the reins.',
    'agentes.lead':
      'From Claude Code, Antigravity, or any MCP client, ask Codex for a second opinion, Gemini for a review, or OpenCode for parallel work. Selachi spawns, isolates, meters, and displays it. Walk through the flow:',

    'rendimiento.title': 'Lightweight by design, and measured.',
    'rendimiento.tableCaption': 'Same-machine comparison. Lower is better across all three metrics.',
    'rendimiento.colTerminal': 'Terminal',
    'rendimiento.colValue': 'Value',
    'rendimiento.ramLabel': 'Private RAM at idle',
    'rendimiento.startupLabel': 'Startup to first visible window',
    'rendimiento.cpuLabel': 'Idle CPU (% of one core)',

    'race.title': 'Feel the difference in milliseconds',
    'race.subtitle': 'Each lane runs in real time until the first window appears.',
    'race.btn': 'Simulate startup',
    'race.replay': 'Replay',
    'race.waiting': 'Idle',
    'race.running': 'Starting…',

    'cta.title': 'Try it on Windows.',
    'cta.lead':
      'Open source under the MIT license. Per-user installer, no administrator privileges required. Not code-signed yet, so SmartScreen may show a prompt on first launch.',
    'cta.primary': 'Download from GitHub',
    'cta.secondary': 'Getting started',
    'cta.copyHint': 'Register MCP server in Claude Code:',
    'cta.copyBtn': 'Copy',

    'footer.lead': 'Native Windows terminal built for working with AI agents.',
    'footer.about': 'Open source under the MIT license. Personal portfolio project built in Rust and GPUI.',
    'footer.col.product': 'Product',
    'footer.col.docs': 'Documentation',
    'footer.col.project': 'Project',
    'footer.link.features': 'Features',
    'footer.link.delegation': 'Agent delegation',
    'footer.link.perf': 'Performance',
    'footer.link.downloads': 'Downloads',
    'footer.link.install': 'Install',
    'footer.link.quickstart': 'Getting started',
    'footer.link.agents': 'Agents & delegation',
    'footer.link.shortcuts': 'Shortcuts',
    'footer.link.config': 'Configuration',
    'footer.link.repo': 'Selachi source',
    'footer.link.webRepo': 'Website source',
    'footer.link.issues': 'Report an issue',
    'footer.note': '© 2026 YewdielMartinez · Built with Astro and motion-kit.',

    'shot.zoom': 'Expand',
    'shot.close': 'Close',
    'shot.prev': 'Previous',
    'shot.next': 'Next',
    'shot.dialog': 'Expanded screenshot',

    'cmd.placeholder': 'Jump to a section, guide, or action…',
    'cmd.empty': 'No matches',
    'cmd.label': 'Command palette',
    'cmd.results': 'Results',

    'toast.copied': 'Command copied to clipboard',
    'toast.copyError': 'Could not copy command',
    'toast.sonar': 'Shark sonar emitted',
    'toast.themeDark': 'Dark theme enabled',
    'toast.themeLight': 'Light theme enabled',
    'toast.langChanged': 'Switched language to English',

    'docs.home': 'Home',
    'docs.docs': 'Documentation',
    'docs.prev': 'Previous',
    'docs.next': 'Next',
    'docs.toc': 'On this page',
    'docs.label': 'Documentation',
    'docs.breadcrumb': 'Breadcrumb',
    'docs.pager': 'Previous and next',
    'docs.backTop': 'Back to top ↑',
    'ascii.hint': 'Move pointer or click across the shark',
    'ascii.top': 'Back to top ↑',
  },
};

export const UI_HTML: Record<Lang, Record<string, string>> = {
  es: {
    'hero.note':
      'Gratis y de código abierto (MIT). Instalador por usuario, sin administrador. <a href="https://github.com/YewdielMartinez/selachi">Código en GitHub</a>.',

    'feat.usage.body':
      '<p>Selachi lee los registros que Claude Code y Codex ya escriben en tu máquina (y la base de datos local de OpenCode y Antigravity), sin enviar nada a ningún servidor.</p><ul><li><strong>Sesión, día y semana</strong>, y desglose por rama.</li><li><strong>Límites</strong> de 5 horas y semanales con su origen: «oficial» o «estimado».</li><li><strong>Pronóstico</strong>: a este ritmo, cuándo llegas al 100 %.</li></ul>',

    'feat.git.body':
      '<p>Un panel con el estado de git y las acciones habituales. Las operaciones sensibles muestran una vista previa y piden confirmación.</p><ul><li><strong>Stage, commit, pull y push</strong>, historial y checkpoints.</li><li><strong>PR y checks de CI</strong> de la rama actual, con <code>gh</code>. Si un check falla, puedes enviarlo al agente.</li><li><strong>Worktrees</strong>: crear, listar y abrir.</li></ul>',

    'feat.chat.body':
      '<p>El mismo trabajo, dos vistas. El chat usa la sesión de cada CLI: Selachi no pide claves de API.</p><ul><li><strong>Claude Code, Codex, OpenCode, Gemini y Antigravity</strong>.</li><li>Herramientas agrupadas en una línea, aprobaciones en el propio hilo y coste por mensaje.</li><li><strong>Puente chat ↔ terminal</strong>: cada comando del agente se abre en la terminal.</li></ul>',

    'feat.procs.body':
      '<p>Los agentes lanzan servidores que se quedan vivos. Cada terminal y cada hilo corre dentro de un Job Object de Windows, así que Selachi sabe a quién pertenece cada proceso.</p><ul><li><strong>Huérfanos</strong> y «zombis de puerto» (el típico «puerto 5173 ya está en uso»).</li><li><strong>Detener</strong> un árbol, siempre con vista previa y confirmación.</li><li>No toca procesos que no estén en sus jobs sin que tú lo elijas.</li></ul>',

    'feat.viewer.body':
      '<p>Un visor de solo lectura: para editar, el botón «Abrir en editor».</p><ul><li><strong>Código, diff contra HEAD, Markdown, JSON/TOML</strong> e imágenes.</li><li><strong>Plugins de gramática</strong>: la versión base resalta JSON, TOML, CSS, HTML y Markdown; C#, Rust, TypeScript, Python, PowerShell… se instalan aparte.</li><li>Ctrl+clic en una ruta de la salida de la terminal la abre aquí.</li></ul>',

    'feat.layout.body':
      '<p>Del terminal mínimo al orquestador de varios paneles. Cambias de preset desde un panel desplegable (<kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>L</kbd>) y se aplica al instante.</p><ul><li><strong>Terminal, Espacios, Orquestador, Chat y Zen</strong>, más los tuyos.</li><li>Responsive: se adapta desde media pantalla hasta 4K.</li><li><strong>Tab inteligente</strong> en PowerShell: acepta la sugerencia gris o abre el menú de completado.</li></ul>',

    'agentes.capMain':
      '<b>Mapa de subagentes</b> con árbol, grafo y línea de tiempo; el inspector muestra el prompt exacto, los límites, la actividad en vivo y el coste.',
    'agentes.capLimits': '<b>Límites</b> que configuras en Ajustes.',
    'agentes.capProfiles': '<b>Perfiles</b>: «Tests», «Revisor de seguridad»… con su agente y sus límites.',

    'rendimiento.lead':
      'Es la razón de que Selachi exista: una terminal que puedes dejar abierta todo el día. Esto es lo que mide su propio harness (<code>bench/compare.ps1</code>) en Windows, en release y sin tocar nada, en la misma máquina.',
    'rendimiento.notes':
      'Selachi usa algo más de CPU en reposo que Windows Terminal (0,6 % frente a 0,05 % de un núcleo): es un número honesto, no uno elegido. Memoria: «RAM privada» (Private Bytes), que no cuenta DLL compartidas. Arranque: hasta la primera ventana visible. Son medidas de una sola máquina; la tuya dará otros números.',
  },
  en: {
    'hero.note':
      'Free and open source (MIT). Per-user installer, no admin needed. <a href="https://github.com/YewdielMartinez/selachi">Source on GitHub</a>.',

    'feat.usage.body':
      '<p>Selachi reads the local logs Claude Code and Codex already write on your machine (plus the local OpenCode and Antigravity databases) without sending anything to any server.</p><ul><li><strong>Session, day and week</strong> totals, broken down by branch.</li><li><strong>5-hour and weekly limits</strong> with explicit source: “official” or “estimated”.</li><li><strong>Forecast</strong>: at this pace, when you hit 100%.</li></ul>',

    'feat.git.body':
      '<p>A panel with git status and everyday actions. Sensitive operations show a preview and ask for confirmation first.</p><ul><li><strong>Stage, commit, pull and push</strong>, history and checkpoints.</li><li><strong>PRs and CI checks</strong> for the current branch via <code>gh</code>. Send failing checks straight to an agent.</li><li><strong>Worktrees</strong>: create, list and open.</li></ul>',

    'feat.chat.body':
      '<p>Same workflow, two views. The chat uses each CLI’s native session: Selachi never asks for API keys.</p><ul><li><strong>Claude Code, Codex, OpenCode, Gemini and Antigravity</strong>.</li><li>Grouped single-line tool calls, inline approvals and per-message cost.</li><li><strong>Chat ↔ terminal bridge</strong>: open any agent command directly in the shell.</li></ul>',

    'feat.procs.body':
      '<p>Agents spawn dev servers and leave them alive. Every terminal and thread runs inside a Windows Job Object, so Selachi knows which agent owns every process.</p><ul><li><strong>Orphans</strong> and port zombies (the classic “port 5173 already in use”).</li><li><strong>Stop</strong> an entire process tree, always with preview and confirmation.</li><li>Never touches processes outside its own jobs unless you choose to.</li></ul>',

    'feat.viewer.body':
      '<p>A fast read-only viewer—hit “Open in editor” whenever you want to edit.</p><ul><li><strong>Code, diff against HEAD, Markdown, JSON/TOML</strong> and images.</li><li><strong>Grammar plugins</strong>: base install highlights JSON, TOML, CSS, HTML and Markdown; C#, Rust, TypeScript, Python, PowerShell… install on demand.</li><li>Ctrl+click any path in terminal output to open it right here.</li></ul>',

    'feat.layout.body':
      '<p>From a distraction-free terminal to a multi-pane orchestrator. Switch presets from a dropdown (<kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>L</kbd>) and apply live.</p><ul><li><strong>Terminal, Spaces, Orchestrator, Chat and Zen</strong>, plus your own presets.</li><li>Responsive from half-screen splits up to 4K monitors.</li><li><strong>Smart Tab</strong> in PowerShell: accept grey inline suggestions or open the completion menu.</li></ul>',

    'agentes.capMain':
      '<b>Subagent map</b> with tree, graph and timeline views; the inspector shows the exact prompt, limits, live activity and cost.',
    'agentes.capLimits': '<b>Guardrails</b> you configure in Settings.',
    'agentes.capProfiles': '<b>Profiles</b>: “Tests”, “Security reviewer”… with dedicated agent and limits.',

    'rendimiento.lead':
      'This is why Selachi exists: a terminal you can keep open all day. Here is what its own benchmark harness (<code>bench/compare.ps1</code>) measures on Windows, release build, untouched, on the exact same machine.',
    'rendimiento.notes':
      'Selachi uses slightly more idle CPU than Windows Terminal (0.6% vs 0.05% of one core): an honest figure, not cherry-picked. Memory is “Private Bytes”, excluding shared DLLs. Startup is measured to first visible window. Single-machine numbers; yours will vary.',
  },
};

export const SHARK_TELEMETRY: Record<Lang, string[]> = {
  es: [
    'reposo · 86 MB RAM privada',
    'arranque · 236 ms hasta ventana',
    'agentes · Claude · Codex · OpenCode · Gemini · Antigravity',
    'delegación · MCP stdio · 0 puertos abiertos',
  ],
  en: [
    'idle · 86 MB private RAM',
    'startup · 236 ms to first window',
    'agents · Claude · Codex · OpenCode · Gemini · Antigravity',
    'delegation · MCP stdio · 0 open ports',
  ],
};

export const HARNESS_UI: Record<
  Lang,
  {
    tablistLabel: string;
    prev: string;
    next: string;
    play: string;
    pause: string;
    copyLabel: string;
    copiedLabel: string;
    errorLabel: string;
  }
> = {
  es: {
    tablistLabel: 'Pasos de una delegación',
    prev: 'Anterior',
    next: 'Siguiente',
    play: 'Recorrer flujo',
    pause: 'Pausar',
    copyLabel: 'Copiar',
    copiedLabel: 'Copiado',
    errorLabel: 'No se pudo copiar',
  },
  en: {
    tablistLabel: 'Delegation steps',
    prev: 'Previous',
    next: 'Next',
    play: 'Auto-walk',
    pause: 'Pause',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    errorLabel: 'Copy failed',
  },
};

export const HARNESS_STEPS: Record<Lang, HarnessStep[]> = {
  es: [
    {
      id: 'orquestador',
      node: 'Orquestador',
      meta: 'Cliente MCP · CLI',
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
      meta: 'stdio · 0 puertos',
      who: 'selachi-agent mcp',
      title: 'Ocho herramientas por stdio',
      body: 'El servidor MCP solo habla por la entrada y salida estándar: no abre puertos de red. Expone herramientas tipadas para elegir agente, lanzar la tarea y recoger el resultado.',
      bullets: [
        'Bloqueante o con async: true y consulta posterior.',
        'Un perfil con nombre puede traer agente, modelo, instrucciones y límites propios.',
      ],
      code: { lang: 'text', text: 'list_agents · list_profiles · run_agent\nagent_status · agent_result · cancel_agent\nget_diff · apply_changes' },
    },
    {
      id: 'limites',
      node: 'Límites',
      meta: 'techo: accept_edits',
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
      meta: 'Job Object + worktree',
      who: 'Codex, Gemini, OpenCode, Claude o Antigravity',
      title: 'Se ejecuta aislado y medido',
      body: 'Selachi lanza el CLI del otro agente en modo headless, dentro de un Job Object, y puede darle un worktree de git propio con un checkpoint previo para no pisar tu trabajo. Cada ejecución queda como hilo hijo del padre, con sus tokens y su coste.',
      bullets: [
        'Claude por stream-json, Codex por app-server, el resto por ACP.',
        'Si el agente edita, lo hace en su worktree, no en tu árbol de trabajo.',
      ],
      code: { lang: 'powershell', text: 'selachi-agent run codex --permission accept-edits --worktree "revisa los tests de auth"' },
    },
    {
      id: 'aprobaciones',
      node: 'Aprobaciones',
      meta: 'ask · allowlist · auto',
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
      meta: 'diff + vista previa',
      who: 'Revisas y aplicas',
      title: 'Nada entra en tu proyecto sin tu confirmación',
      body: 'Al terminar ves el diff del worktree y el mapa de subagentes con el prompt exacto, los límites aplicados, las aprobaciones y el coste. apply_changes solo devuelve un plan: quien aplica los cambios eres tú, con vista previa.',
      bullets: [
        'Un plan de riesgo alto o que no aplica limpio queda bloqueado.',
        'También desde el terminal: selachi-agent apply <run_id>.',
      ],
      code: { lang: 'powershell', text: 'selachi-agent diff <run_id> --stat\nselachi-agent apply <run_id> --dry-run' },
    },
  ],
  en: [
    {
      id: 'orquestador',
      node: 'Orchestrator',
      meta: 'MCP client · CLI',
      who: 'Claude Code, Antigravity or any MCP client',
      title: 'One agent asks another for help',
      body: 'Inside a Claude Code session (in a tab or chat thread), the agent delegates a subtask like a tool call: a second opinion, a cross-review, or parallel mechanical work.',
      bullets: [
        'Over MCP: registered once via Settings → Agents → Delegation or a single command.',
        'Without MCP: any shell-capable agent can invoke the selachi-agent CLI directly.',
      ],
      code: { lang: 'powershell', text: 'claude mcp add -s user selachi -- "$env:LOCALAPPDATA\\Programs\\Selachi\\selachi-agent.exe" mcp' },
    },
    {
      id: 'mcp',
      node: 'MCP Server',
      meta: 'stdio · 0 ports',
      who: 'selachi-agent mcp',
      title: 'Eight typed tools over stdio',
      body: 'The MCP server talks strictly over standard input and output—it opens zero network ports. It exposes typed tools to pick an agent, start a run and collect results.',
      bullets: [
        'Blocking or async: true with later polling.',
        'Named profiles bundle an agent, model, instructions and custom limits.',
      ],
      code: { lang: 'text', text: 'list_agents · list_profiles · run_agent\nagent_status · agent_result · cancel_agent\nget_diff · apply_changes' },
    },
    {
      id: 'limites',
      node: 'Limits',
      meta: 'ceiling: accept_edits',
      who: 'Permissions, profiles and budget',
      title: 'The parent’s permission is the ceiling',
      body: 'A delegated run can never hold broader permissions than its caller. Read-only by default, and Full mode can never be delegated. Every run enforces a timeout, token budget and concurrency cap.',
      bullets: [
        'If an agent’s weekly usage exceeds your threshold, run_agent rejects it with a clear reason.',
        'Prompts and outputs pass through secret redaction before display or storage.',
      ],
      code: {
        lang: 'toml',
        text: '[delegation]\nmax_permission = "accept_edits"\nmax_concurrent = 3\nmax_depth = 1        # child cannot re-delegate\ntimeout_secs = 900\ndaily_token_budget = 2000000',
      },
    },
    {
      id: 'subagente',
      node: 'Subagent',
      meta: 'Job Object + worktree',
      who: 'Codex, Gemini, OpenCode, Claude or Antigravity',
      title: 'Runs isolated and metered',
      body: 'Selachi spawns the target agent’s CLI headlessly inside a Windows Job Object and can isolate it in its own git worktree with a checkpoint so your working tree stays untouched.',
      bullets: [
        'Claude via stream-json, Codex via app-server, others via ACP.',
        'If the subagent edits files, edits land in its worktree, not your working branch.',
      ],
      code: { lang: 'powershell', text: 'selachi-agent run codex --permission accept-edits --worktree "review the auth tests"' },
    },
    {
      id: 'aprobaciones',
      node: 'Approvals',
      meta: 'ask · allowlist · auto',
      who: 'Selachi attention queue',
      title: 'The parent cannot approve itself',
      body: 'Commands the subagent wants to execute go to your attention queue. Approve command by command, use a profile allowlist, or turn prompts off; profiles and runs can only lower permission mode, never raise it.',
      bullets: [
        'A hard-coded blocklist always denies dangerous commands: git push, git commit, git reset --hard, rm -rf outside the project, credential files.',
        '“Always allow in this profile” appends the pattern to that profile’s allowlist.',
      ],
      code: { lang: 'toml', text: '[delegation]\napprovals = "ask"   # ask | allowlist | auto\napproval_timeout_secs = 120' },
    },
    {
      id: 'aplicar',
      node: 'You',
      meta: 'diff + preview',
      who: 'Review and apply',
      title: 'Nothing enters your repo without confirmation',
      body: 'Once finished, inspect the worktree diff and subagent map with the exact prompt, applied limits, approvals and cost. apply_changes only returns a plan: you apply changes yourself with a preview.',
      bullets: [
        'High-risk plans or dirty patches are blocked automatically.',
        'Also available from the shell: selachi-agent apply <run_id>.',
      ],
      code: { lang: 'powershell', text: 'selachi-agent diff <run_id> --stat\nselachi-agent apply <run_id> --dry-run' },
    },
  ],
};

export const PERF_I18N: Record<
  Lang,
  {
    comparison: string;
    stats: Record<'ram' | 'startup' | 'cpu', { short: string; label: string }>;
    race: {
      waiting: string;
      running: string;
      ready: (ms: number) => string;
      delta: (ms: number, extra: number) => string;
      simulate: string;
      replay: string;
    };
  }
> = {
  es: {
    comparison: 'frente a Windows Terminal',
    stats: {
      ram: { short: 'RAM en reposo', label: 'RAM privada en reposo' },
      startup: { short: 'Arranque', label: 'Arranque hasta la primera ventana' },
      cpu: { short: 'CPU en reposo', label: 'CPU en reposo (% de un núcleo)' },
    },
    race: {
      waiting: 'En espera',
      running: 'Arrancando…',
      ready: (ms) => `Listo · ${ms} ms`,
      delta: (ms, extra) => `${ms} ms · +${extra} ms`,
      simulate: 'Simular arranque',
      replay: 'Repetir',
    },
  },
  en: {
    comparison: 'vs Windows Terminal',
    stats: {
      ram: { short: 'Idle RAM', label: 'Private RAM at idle' },
      startup: { short: 'Startup', label: 'Startup to first visible window' },
      cpu: { short: 'Idle CPU', label: 'Idle CPU (% of one core)' },
    },
    race: {
      waiting: 'Idle',
      running: 'Starting…',
      ready: (ms) => `Ready · ${ms} ms`,
      delta: (ms, extra) => `${ms} ms · +${extra} ms`,
      simulate: 'Simulate startup',
      replay: 'Replay',
    },
  },
};

/**
 * Título y descripción de páginas que no son la home (docs, 404): vienen de
 * <meta name="sl:title-es|sl:title-en"> y <meta name="sl:desc-es|sl:desc-en"> en el documento dado.
 */
export function applyDocMeta(lang: Lang, doc: Document = document): void {
  const pick = (name: string) => doc.querySelector<HTMLMetaElement>(`meta[name="${name}-${lang}"]`)?.content;
  const title = pick('sl:title');
  if (title) doc.title = title;
  const desc = pick('sl:desc');
  const meta = doc.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (desc && meta) meta.content = desc;
}

export function getLang(): Lang {
  if (typeof document === 'undefined') return 'es';
  return document.documentElement.getAttribute('data-sl-lang') === 'en' ? 'en' : 'es';
}

export function setLang(lang: Lang): void {
  if (typeof document === 'undefined') return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* modo privado sin almacenamiento */
  }
  const r = document.documentElement;
  r.lang = lang;
  r.setAttribute('data-sl-lang', lang);
  window.dispatchEvent(new CustomEvent('selachi:lang-change', { detail: { lang } }));
}

export function onLangChange(fn: (lang: Lang) => void): () => void {
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<{ lang?: Lang }>).detail;
    fn(detail?.lang ?? getLang());
  };
  window.addEventListener('selachi:lang-change', handler);
  return () => window.removeEventListener('selachi:lang-change', handler);
}

/** Aplica traducciones declarativas en [data-i18n], [data-i18n-html] y [data-i18n-attr]. */
export function applyDomTranslations(lang: Lang, scope: ParentNode = document): void {
  const dict = UI_TEXT[lang];
  const htmlDict = UI_HTML[lang];

  scope.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (!key) return;
    const val = dict[key];
    if (val !== undefined) el.textContent = val;
  });

  scope.querySelectorAll<HTMLElement>('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (!key) return;
    const val = htmlDict[key];
    if (val !== undefined) el.innerHTML = val;
  });

  scope.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach((el) => {
    const spec = el.dataset.i18nAttr;
    if (!spec) return;
    for (const pair of spec.split(';')) {
      const idx = pair.indexOf(':');
      if (idx <= 0) continue;
      const attr = pair.slice(0, idx).trim();
      const key = pair.slice(idx + 1).trim();
      const val = dict[key];
      if (val !== undefined) el.setAttribute(attr, val);
    }
  });

  if (scope === document && typeof location !== 'undefined' && (location.pathname === '/' || location.pathname === '/index.html')) {
    document.title = dict['meta.title'];
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) metaDesc.content = dict['meta.description'];
  }
}
