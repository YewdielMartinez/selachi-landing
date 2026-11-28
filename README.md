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
| `src/components/` | Cabecera, pie, capturas, funciones, rendimiento y la isla `HarnessFlow` |
| `src/scripts/main.ts` | Monta y desmonta las piezas de motion-kit en cada navegación |
| `src/lib/site.ts` | URL del repo y de releases, navegación y medidas de rendimiento |
| `src/assets/shots/` | Capturas reales de Selachi (Astro las sirve en WebP con tamaños responsive) |

## Diseño

- **Tema**: el tema `oled` de motion-kit: negro puro en oscuro y blanco puro en claro. Por defecto sigue al sistema; el interruptor de la cabecera guarda la elección (`localStorage`, clave `selachi-theme`).
- **Acentos**: `#00AAFF` para señales (indicadores, barras, foco en oscuro) y `#005EEB` para la acción principal.
- **Tipografía**: DM Sans para todo y Geist Mono solo para código, ambas auto-hospedadas con Fontsource.
- **Movimiento**: componentes y recetas GSAP de motion-kit; todo respeta `prefers-reduced-motion`.
- **Navegación**: `<ClientRouter />` de Astro. La cabecera, el menú móvil y el árbol de la documentación persisten entre páginas, así que el indicador del árbol se mueve a la página nueva sin recargar.

## Licencia

MIT. Ver [LICENSE](LICENSE). motion-kit tiene su propia licencia.
