# Selachi · web y documentación

Landing y documentación de [Selachi](https://github.com/YewdielMartinez/selachi), una terminal nativa en Rust y GPUI para Windows hecha para trabajar con agentes de IA.

Hecha con [Astro](https://astro.build), islas de React y [motion-kit](https://motion-kit-playground.vercel.app) (`@yewdiel21/motion-kit`) para la interfaz, los temas y las animaciones.

## Uso

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # genera dist/
npm run preview    # sirve dist/
npm run check      # tipos de Astro y TypeScript
```

Con `npm run preview` en marcha:

```sh
npm run shots      # capturas de home y docs (1440 y 390 px, claro y oscuro) en screenshots/
npm run test:nav   # navegación de la documentación sin recarga (Playwright)
npm run test:text  # ningún texto roto letra a letra ni scroll horizontal (1440–360 px, claro y oscuro)
npm run og         # regenera public/og.png
```

La URL pública se toma de `SITE_URL` (por defecto `https://selachi.example`, ver `src/lib/site-url.mjs`):

```sh
SITE_URL=https://tu-dominio npm run build
```

## Estructura

| Ruta | Contenido |
|---|---|
| `src/pages/index.astro` | Landing |
| `src/pages/docs/[...slug].astro` | Plantilla de la documentación |
| `src/content/docs/*.mdx` | Páginas: Instalar, Primeros pasos, Agentes y delegación, Atajos, Configuración |
| `src/content/docs-en/*.mdx` | Su traducción al inglés (mismo nombre de archivo) |
| `src/components/` | Cabecera, pie, capturas, funciones, rendimiento y la isla `HarnessFlow` |
| `src/scripts/main.ts` | Monta y desmonta las piezas de motion-kit en cada navegación |
| `src/lib/site.ts` | URL del repo y de releases, navegación y medidas de rendimiento |
| `src/assets/shots/` | Capturas reales de Selachi (Astro las sirve en WebP con tamaños responsive) |

## Diseño

- **Tema**: el tema `oled` de motion-kit: negro puro en oscuro y blanco puro en claro. La primera visita es en **claro**; el interruptor de la cabecera guarda la elección (`localStorage`, clave `selachi-theme`), que manda a partir de ahí.
- **Idioma**: español e inglés sin recargar (`localStorage`, clave `selachi-lang`). La documentación tiene las dos versiones en `src/content/docs` (es) y `src/content/docs-en` (en, mismo id) y cada página lleva ambas: se ve la de `html[data-sl-lang]`, que el script del `<head>` fija antes del primer pintado.
- **Acentos**: `#00AAFF` para señales (indicadores, barras, foco en oscuro) y `#005EEB` para la acción principal.
- **Tipografía**: DM Sans para todo (también la marca «Selachi») y Geist Mono para código y etiquetas, ambas auto-hospedadas con Fontsource.
- **Movimiento**: componentes y recetas GSAP de motion-kit; scroll suave con [Lenis](https://github.com/darkroomengineering/lenis) (solo con ratón/trackpad, cargado aparte). Todo respeta `prefers-reduced-motion`.
- **Tiburón y oleaje**: las barras del tiburón mezclan su gris con un acento que va de `#005EEB` (cola) a `#00AAFF` (cabeza), con una ola de color que lo recorre y reacciona al cursor y al scroll; las olas entre secciones son capas casi monocromas con una sola cresta en degradado.
- **Navegación**: `<ClientRouter />` de Astro. La cabecera, el menú móvil y el árbol de la documentación persisten entre páginas, así que el indicador del árbol se mueve a la página nueva sin recargar.

## Licencia

MIT. Ver [LICENSE](LICENSE). motion-kit tiene su propia licencia.
