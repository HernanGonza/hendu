# Dirección visual: "Cuaderno de guardia"

Especificación que siguen todas las pantallas. Objetivo: que NO se vea como una plantilla genérica de IA.

## Concepto
Una mesa de guardia con registro en papel. Cada consulta es un **asiento con folio**; los paneles se separan con **reglas finas** como en un libro de actas; el color de la organización es **tinta** que tiñe el papel, no un botón relleno.

## Tokens (ya definidos en `packages/shared/src/tokens.css` y `tema.ts`)
- Papel/tinta: `bg-papel`, `bg-papel-2`, `bg-papel-3`, `text-tinta`, `text-tinta-suave`, `border-linea`. Salen del matiz de la marca (OKLCH), con contraste verificado en claro y oscuro (`data-tema="oscuro"` en `<html>`).
- Marca: `--color-principal` (+ `-texto`, `-suave`, `-hover`, `--color-sobre-principal`), `--color-acento` (+ `-texto`, `-suave`, `--color-sobre-acento`). Usar `*-texto` para texto de marca sobre papel.
- Tipografía: `font-display` (Fraunces) SOLO para títulos de panel, nombre del producto y números grandes; `font-sans` (IBM Plex Sans) para texto; `font-mono` (IBM Plex Mono) para folios, horas, plazos, DNI enmascarado y conteos (clase `.folio`).
- Escala: 11 mono-meta, 13 denso, 14 cuerpo, 16 público, 22 título de panel, 36 y 56 números grandes. Mínimo 12px para texto de lectura (11px solo mono-meta en mayúsculas).
- Forma: radios 0 en paneles y tablas, 2px en controles (`rounded-[2px]`/`--radius-control`). Esquina cortada (`.esquina-cortada`) en sellos y botón primario. Sombra única: `shadow-canto` en menús y popovers.
- Clases utilitarias: `.folio`, `.doble-regla`, `.esquina-cortada`, `.grano`, `.rayado`, `.kbd`, `animar-asentar`, `animar-estampar`, `animar-pulso`.

## Tres firmas visuales (obligatorias)
1. **Folio y doble regla**: cada consulta lleva folio mono (`N.º 0142 · 14:32`); los encabezados de panel llevan doble regla.
2. **Regla de plazo**: no es barra de progreso; es una regla con marcas por hora hábil y un cursor; la última hora pasa a color de peligro con texto ("vence en 40 min"). Plazo urgente fuera de horario: marca de luna.
3. **Sello de estado**: rectángulo de borde 1.5px, esquina cortada, texto en mayúsculas mono, sin relleno (relleno suave solo en Resuelta). Es la ÚNICA forma de mostrar un estado.

## Dónde va el color vivo de la marca
Riel lateral sólido en `--color-principal` con grano de papel; números grandes de Fraunces en `--color-principal-texto`; selección = barra de 3px a la izquierda + título en tinta de marca (sin fondo teñido); acento (`--color-acento`) en UN elemento por pantalla.

## Prohibido
Tarjetas blancas con radio grande y sombra suave; `rounded-xl/2xl`, `shadow-lg/xl`, `bg-gradient-*`, `backdrop-blur`; degradados violeta/azul; íconos en círculos pastel; Inter/grises slate; héroes con badge; dashboards de 4 KPI iguales con ícono; spinners de pantalla completa; springs/rebotes/confeti; emojis como íconos; ilustraciones de stock; colores/logos de organizaciones en el código; estados solo por color; `outline: none` sin reemplazo. Un test (`tests/estilo-prohibido.test.ts`) lo verifica.

## Movimiento
Filetes que se dibujan (scaleX 220ms), mensaje nuevo que se asienta (6px + fade 160ms), sello que se estampa (scale 1.08→1, 140ms), números grandes con conteo corto de 350ms solo en la primera carga. Skeletons: bloques planos en `papel-3` con pulso de opacidad. Solo `transform` y `opacity`. Con `prefers-reduced-motion` todo instantáneo (`MotionConfig reducedMotion="user"` si se usa `motion`).

## Iconografía
Lucide con `strokeWidth` 1.5 y terminaciones cuadradas, tamaños 16 y 20, nunca dentro de círculos de color. Ilustraciones propias en SVG de línea 1.5px en `currentColor` (sobre, ficha, reloj, regla, sello) con un único relleno `papel-3`, vía un componente `<Ilustracion nombre>`.

## Microcopy (voseo, seco y cálido; en `textos/es-ar.ts`)
Bandeja vacía: "Bandeja al día. Nadie espera respuesta." · Sin resultados: "Nada con ese nombre. Probá con otra parte del apellido." · Aviso enviado: "Aviso en camino. Te contamos cómo les llega." · Error: "Esto no salió como esperábamos. Reintentá; si sigue, avisale a administración." · Plazo vencido: "Vencida hace 2 h. Tomala o derivala." · Sin datos: "Todavía no hay datos de este período."

## Por pantalla
- **Bandeja/conversación**: 3 columnas separadas por filetes, sin tarjetas; fila de 56px (folio mono, nombre 600, vista previa `tinta-suave`, sello a la derecha); burbujas rectangulares de 2px (entrantes sin relleno con filete; salientes `papel-3`); nota interna con `.rayado` y rótulo "Nota interna · no la ve el afiliado"; respuestas del área como "entradas de registro" con sello y hora.
- **Derivación/revisión**: tres pasos como capítulos ("1. A quién", "2. Qué le pasás", "3. Revisá y enviá") con números grandes Fraunces; resumen final como asiento con folio.
- **Ficha de afiliado**: nombre en Fraunces 36px, datos en mono debajo, doble regla; datos en tabla de dos columnas con filetes; historial como índice (fecha, folio, sello), no línea de tiempo con puntos.
- **Avisos**: editor + vista previa dentro de marco "prueba de imprenta" con marcas de registro y rótulo "Así lo ve quien lo recibe"; verde de la burbuja = tokens `--color-sim-*`; contador de caracteres como regla de medida.
- **Indicadores**: un número grande Fraunces por indicador, cifra en tinta de marca, comparación en mono; gráficos SVG propios sin gradiente ni área sombreada (barras finas y líneas finas, etiquetas directas, series en tinta y trama —rayas, puntos—, nunca solo color); cada gráfico con resumen en texto y tabla alternativa. Composición asimétrica, no 4 KPI iguales.
- **Configuración**: índice numerado a la izquierda ("01 Marca", "02 Horarios"…); formularios en columna única con filas separadas por filetes; selector de color con muestra de papel y tinta en vivo y contraste calculado.
- **Ingreso**: pantalla partida: riel de marca con nombre de la organización en Fraunces 56px y grano; a la derecha el formulario sobre papel, sin tarjeta.
- **Página pública**: mobile-first, una pregunta por pantalla con numeración tipo capítulo, campos con filete inferior y etiqueta arriba (16px, objetivo táctil 48px), botón fijo al pie con esquina cortada, confirmación con sello estampado en SVG y folio del trámite.
- **Vacío/carga/error**: ilustración de línea + frase + acción; skeletons con la forma real; error con sello "No pudimos cargar", causa en lenguaje claro y "Reintentar".

## Criterios de aceptación
Foco visible de 2px en todo; recorrido completo por teclado; objetivos táctiles ≥44px en el público y ≥32px en tablas densas; nada de información solo por color; `prefers-reduced-motion` y `prefers-contrast: more` respetados; sin scroll horizontal desde 320px; modo claro y oscuro con las dos organizaciones de prueba; `pnpm check`, `pnpm test` y los e2e en verde; `tests/marca-blanca.test.ts` en verde.

## Layout: ancho completo, sin columnas centradas
Cada pantalla ocupa todo el ancho y alto del área de trabajo (junto al riel). No se usan contenedores centrados con `mx-auto max-w-*`; solo se acota el ancho de lectura de párrafos (`max-w-[68ch]`) y de campos individuales. El shell es `h-dvh` sin scroll de página: cada región (lista, conversación, detalle, formularios) tiene su scroll interno y los encabezados y el editor quedan fijos. En escritorio se usan varias columnas (maestro/detalle, grillas de gráficos); se revisa a 1440, 1920 y 2560 px.
