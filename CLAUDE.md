@AGENTS.md

## Proyecto

- Aireflow: e-commerce de aire acondicionado con instalación y seguimiento de por vida. España, empezando por Cataluña (`src/lib/service-area.ts`).
- Textos en español peninsular (tú). Sin rayas (—) en textos de la web.
- Diseño: minimalista, liquid glass, neutros con azul niebla. Sin badges en píldora, sin secciones numeradas, sin animaciones de scroll, sin separadores de 1px.
- Productos: solo fotos y fichas técnicas oficiales del fabricante. Nunca ilustraciones ni datos inventados.
- Precios en céntimos con IVA incluido. Nunca confiar en precios del cliente: se recalculan en el servidor.
- Marca: logotipo oficial en `public/brand/` (generado con los contornos reales de la tipografía Manrope, licencia OFL). Se usa como archivo (utilidad CSS `wordmark`), nunca redibujado a mano.
- Cuentas con Better Auth (`src/lib/auth.ts`, opciones compartidas en `src/lib/auth-options.ts`). Si cambian los campos de usuario: `npm run db:auth-schema` y luego `npm run db:generate`.
- Instaladores: solo los `verificado` son públicos o reciben pedidos. Los datos de `npm run db:demo` llevan `isDemo` y se muestran como demostración: nunca presentarlos como reales.
- Reseñas: solo del cliente de un pedido instalado, una por pedido. No crear reseñas falsas.
- Explicaciones con «maquetas vivas» (`ScreenPreview`, `src/components/how-it-works/`): pintan los componentes reales en pequeño y sin poder pulsarlos, así nunca se desfasan. Todas las ventanas miden lo mismo, sobre el tono niebla de la web, sin marco ni sombra; la pantalla sigue por debajo del borde. Los datos inventados van solo en `src/lib/examples.ts` y la sección lo dice («con datos de ejemplo»). Un componente que sale en una maqueta usa container queries (`@container`, `@md:`) en vez de `sm:`/`lg:`; si un formulario sale dos veces en una página, la copia lleva `idPrefix`.
- Tweaks «antes / ahora» (temporales, solo con `npm run dev`): `<Tweak>` muestra en cada sitio la versión con iconos o con maquetas según el panel flotante. En un build solo existe «ahora». Cuando se decida, quedarse con la versión elegida en cada sitio y borrar `src/lib/tweaks.ts`, `src/components/tweak.tsx`, `src/components/tweaks-panel.tsx` y lo suyo en `src/app/layout.tsx`.
- Memoria del proyecto (estado, decisiones, catálogo, instaladores, roadmap): vault de Obsidian en `/Users/agomezu/Claude/Obsidian/Projects/Aireflow/`. Leer `Aireflow.md` antes de empezar y actualizarlo tras avances importantes.
