import { LECCIONES } from './lecciones';
import type { Parte } from '../arte/Escena';

// Qué parte de la isla se pinta al terminar cada lección del mundo 3.
export const PINTA: Record<string, Parte[]> = {
  '3-1': ['cielo'], '3-2': ['lago'], '3-3': ['montanas', 'loma'], '3-4': ['lenga', 'nido'], '3-5': ['coiron', 'notro'],
};

/** Próxima lección: la primera no hecha; si están todas, se repasan las últimas en ronda. */
export function siguienteLeccion(hechas: string[], completadas = 0): string {
  const pendiente = LECCIONES.find((l) => !hechas.includes(l.id));
  if (pendiente) return pendiente.id;
  const repaso = LECCIONES.slice(2);
  return repaso[completadas % repaso.length].id;
}
