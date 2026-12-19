import { CANALES, type Canal } from '@plataforma/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Boton } from '../componentes/ui/boton';
import { AreaDeTexto, Campo, Entrada, Selector } from '../componentes/ui/campos';
import { avisoBreve, mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { t } from '../textos/es-ar';

type Org = { slug: string; nombre: string };

// Herramienta de DESARROLLO: no usa ningún servicio externo.
export function Simulador() {
  const [slug, setSlug] = useState('');
  const [canal, setCanal] = useState<Canal>('whatsapp');
  const [contacto, setContacto] = useState('5493400000100');
  const [perfil, setPerfil] = useState('Persona de prueba');
  const [texto, setTexto] = useState('Hola, quería hacer una consulta');
  const orgs = useQuery({
    queryKey: ['dev-orgs'],
    queryFn: () => api<Org[]>('/dev/organizaciones'),
  });

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    try {
      await api('/dev/simulador/mensaje', {
        cuerpo: { slug, canal, idContacto: contacto, nombrePerfil: perfil || null, texto },
      });
      await avisoBreve(t.simulador.enviado);
      setTexto('');
    } catch (e) {
      await mostrarError(e instanceof Error ? e.message : t.comun.errorGeneral);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-semibold">{t.simulador.titulo}</h1>
      <p className="mt-1 mb-6 text-sm text-gris-600">{t.simulador.descripcion}</p>
      <form
        onSubmit={enviar}
        className="flex flex-col gap-4 rounded-xl border border-gris-200 bg-white p-6"
      >
        <Campo etiqueta="Organización">
          <Selector value={slug} onChange={(e) => setSlug(e.target.value)} required>
            <option value="" disabled>
              Elegí una organización
            </option>
            {orgs.data?.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.nombre}
              </option>
            ))}
          </Selector>
        </Campo>
        <Campo etiqueta={t.simulador.canal}>
          <Selector value={canal} onChange={(e) => setCanal(e.target.value as Canal)}>
            {CANALES.map((c) => (
              <option key={c} value={c}>
                {t.canales[c]}
              </option>
            ))}
          </Selector>
        </Campo>
        <Campo
          etiqueta={t.simulador.contacto}
          ayuda="Con el mismo identificador la conversación continúa; con otro se crea una nueva."
        >
          <Entrada value={contacto} onChange={(e) => setContacto(e.target.value)} required />
        </Campo>
        <Campo etiqueta={t.simulador.perfil}>
          <Entrada value={perfil} onChange={(e) => setPerfil(e.target.value)} />
        </Campo>
        <Campo etiqueta={t.simulador.mensaje}>
          <AreaDeTexto rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} required />
        </Campo>
        <Boton type="submit" disabled={!slug || !texto.trim()}>
          {t.simulador.enviar}
        </Boton>
      </form>
    </div>
  );
}
