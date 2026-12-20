# Dirección visual

Interfaz moderna y poco recargada. Reemplaza a la dirección anterior ("Cuaderno de guardia"); el test `estilo-prohibido` se eliminó porque prohibía justo lo que esta dirección usa (radios grandes, sombras suaves).

## Principios

- Superficies gris-azuladas claras (modo claro por defecto) u oscuras; tarjetas blancas con sombra suave.
- Radios grandes: tarjetas 20px, controles 12px, cajones 28px, tarjetas internas 22px, filtros y búsqueda en píldora.
- Color de la organización solo en botones principales, el indicador activo y acentos; todo sale de la configuración (marca blanca).
- Tipografía: Geist Variable para todo.
- Movimiento: transición de pantalla con desvanecido corto (0,22 s); indicador de la barra lateral animado; gráficos con entrada y elevación al pasar el mouse.

## Estructura

- Barra lateral flotante, colapsable a íconos con tooltip con el nombre al pasar el mouse.
- En móvil (< 768 px) la barra lateral pasa a un cajón que se abre con el botón de menú (hamburguesa) de la barra superior.
- Barra superior: migas, búsqueda (⌘K) e interruptor claro/oscuro (sin opción "sistema").
- Detalles en cajones: la conversación en un cajón derecho; la ficha en otro cajón, o al lado de la conversación (preferencia guardada). En el padrón, la ficha en cajón o junto a la lista (preferencia guardada).
- Todas las pantallas comparten título, tamaño y márgenes (`EncabezadoPanel`).

## Confirmaciones

Todo envío o cambio pide confirmación con SweetAlert (`confirmar()` en `lib/alertas.ts`), salvo los mensajes y notas de los chats. Los cajones y diálogos no se cierran al tocar la confirmación (`dejarPasarAlerta`).

## Gráficos

- Componentes "mono-charts" de Amicro en `src/vendor/amicro/mono-charts`, con su estilo original; solo se les inyectan datos y rótulos.
- Indicadores incluye "Mis gráficos": cada persona elige qué medir (columnas del reporte) y cómo verlo (barras, línea, área, apiladas, dona, torta, dispersión). Se guardan en el navegador por organización y usuario (`localStorage`); pasarlo a la base requiere una migración.
