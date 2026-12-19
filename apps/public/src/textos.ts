// Textos de la página pública (voseo). Los nombres de la organización y las etiquetas vienen de su configuración.
export const t = {
  cargando: 'Cargando…',
  enlaceInvalido:
    'Este enlace no es válido o ya venció. Volvé a escribirnos por el chat y te mandamos uno nuevo.',
  bienvenidaTitulo: (org: string) => `Bienvenido/a a ${org}`,
  bienvenidaTexto:
    'Para ayudarte mejor necesitamos validar tus datos. Son solo dos pasos y toma un minuto.',
  empezar: 'Empezar',
  permisosTitulo: 'Tus permisos',
  permisoAtencion:
    'Acepto que me respondan mis consultas por este canal (necesario para continuar).',
  permisoAvisos: 'Quiero recibir avisos de la organización (opcional).',
  continuar: 'Continuar',
  volver: 'Volver',
  datosTitulo: 'Tus datos',
  dni: 'Número de DNI',
  dniAyuda: 'Solo números, sin puntos.',
  enviar: 'Validar mis datos',
  enviando: 'Enviando…',
  listoTitulo: 'Recibimos tu solicitud',
  listoTexto:
    'Si tus datos coinciden con el padrón, te avisamos por el chat en unos instantes. Ya podés cerrar esta página.',
  errorGeneral: 'No pudimos enviar tus datos. Revisá tu conexión y probá de nuevo.',
  paso: (n: number, total: number) => `Paso ${n} de ${total}`,
} as const;
