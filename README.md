# Hendu

_Rohendu. Te escuchamos._ Hendu es una palabra guaraní que significa oír, escuchar (pronunciación: jen-dú).

Producto de Tacuara: atención por mensajería (WhatsApp, Instagram, Messenger), multi-organización.

## Dónde está desplegado

**Render**, en **https://comunicaciones.tacuara.com.ar**, con el `Dockerfile` de la raíz. Se decidió seguir en Render (Vercel descartado). Detalle en `AGENTS.md`.

Es una demo para mostrar a un cliente. Un cron en cron-jobs.org llama a `https://comunicaciones.tacuara.com.ar/salud` cada 10 minutos para que Render no duerma el servicio.

Cómo trabajar en el código, comandos y reglas: `AGENTS.md`. Especificación: `docs/`.
