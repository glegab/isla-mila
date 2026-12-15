// Reglas de la sesión: hasta 3 lecciones y 15 minutos; luego Mila duerme.
import parametros from '../contenido/parametros.json';

export interface Sesion { inicio: number; ultima: number; lecciones: number; terminada?: number }
export type EstadoSesion = { tipo: 'libre' } | { tipo: 'en-curso' } | { tipo: 'durmiendo'; hasta: number };

const P = parametros.sesion;
const MIN = 60_000;

export function estadoSesion(s: Sesion | undefined, ahora: number, p = P): EstadoSesion {
  if (!s) return { tipo: 'libre' };
  if (s.terminada !== undefined) {
    const hasta = s.terminada + p.descansoHoras * 60 * MIN;
    return ahora >= hasta ? { tipo: 'libre' } : { tipo: 'durmiendo', hasta };
  }
  if (ahora - s.ultima > p.abandonoMinutos * MIN) return { tipo: 'libre' };
  return { tipo: 'en-curso' };
}

/** Al empezar una lección: continúa la sesión o abre una nueva. */
export function empezarLeccion(s: Sesion | undefined, ahora: number, p = P): Sesion {
  const e = estadoSesion(s, ahora, p);
  if (e.tipo === 'en-curso' && s) return { ...s, ultima: ahora };
  return { inicio: ahora, ultima: ahora, lecciones: 0 };
}

/** Al terminar una lección. Devuelve la sesión y si Mila debe irse a dormir. */
export function terminarLeccion(s: Sesion, ahora: number, p = P): { sesion: Sesion; dormir: boolean } {
  const n = { ...s, lecciones: s.lecciones + 1, ultima: ahora };
  const dormir = n.lecciones >= p.leccionesMax || ahora - n.inicio >= p.minutosMax * MIN;
  if (dormir) n.terminada = ahora;
  return { sesion: n, dormir };
}
