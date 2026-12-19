import { Navigate } from '@tanstack/react-router';
import { useSesion } from '../lib/sesion';

export function Inicio() {
  const { usuario } = useSesion();
  const destino =
    usuario.rol === 'area' ? '/area' : usuario.rol === 'comision' ? '/indicadores' : '/bandeja';
  return <Navigate to={destino} />;
}
