export function duracionCorta(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 60000));
  const horas = Math.floor(total / 60);
  const minutos = total % 60;
  if (horas >= 24) return `${Math.floor(horas / 24)} d ${horas % 24} h`;
  if (horas > 0) return `${horas} h ${minutos} min`;
  return `${minutos} min`;
}

export function horaCorta(iso: string, zona: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: zona,
  }).format(new Date(iso));
}

export function fechaCorta(iso: string, zona: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: zona,
  }).format(new Date(iso));
}
