import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Boton } from '../componentes/ui/boton';
import { Campo, Selector } from '../componentes/ui/campos';
import { mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { claveSesion } from '../lib/sesion';
import { t } from '../textos/es-ar';

type Org = { slug: string; nombre: string; colorPrincipal: string; logoUrl: string | null };
type Usuario = { email: string; nombre: string; rol: string };

export function Ingreso() {
  const navegar = useNavigate();
  const cliente = useQueryClient();
  const [slug, setSlug] = useState('');
  const [email, setEmail] = useState('');
  const orgs = useQuery({
    queryKey: ['dev-orgs'],
    queryFn: () => api<Org[]>('/dev/organizaciones'),
  });
  const usuarios = useQuery({
    queryKey: ['dev-usuarios', slug],
    queryFn: () => api<Usuario[]>(`/dev/usuarios?slug=${encodeURIComponent(slug)}`),
    enabled: slug !== '',
  });

  async function entrar(evento: React.FormEvent) {
    evento.preventDefault();
    try {
      await api('/dev/sesion', { cuerpo: { slug, email } });
      await cliente.invalidateQueries({ queryKey: claveSesion });
      await navegar({ to: '/' });
    } catch (e) {
      await mostrarError(e instanceof Error ? e.message : t.comun.errorGeneral);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form
        onSubmit={entrar}
        className="flex w-full max-w-md flex-col gap-5 rounded-xl border border-gris-200 bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-semibold">{t.ingreso.titulo}</h1>
        <Campo etiqueta={t.ingreso.organizacion}>
          <Selector
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setEmail('');
            }}
            required
          >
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
        <Campo etiqueta={t.ingreso.usuario}>
          <Selector
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={!slug}
          >
            <option value="" disabled>
              Elegí un usuario
            </option>
            {usuarios.data?.map((u) => (
              <option key={u.email} value={u.email}>
                {u.nombre} · {u.rol}
              </option>
            ))}
          </Selector>
        </Campo>
        <Boton type="submit" disabled={!slug || !email}>
          {t.ingreso.entrar}
        </Boton>
        <p className="text-xs text-gris-600">{t.ingreso.aviso}</p>
      </form>
    </div>
  );
}
