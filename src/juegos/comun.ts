import type { Actividad } from '../logica/lecciones';

export interface PropsJuego<T extends Actividad['tipo']> {
  act: Extract<Actividad, { tipo: T }>;
  alTerminar: () => void;
}

export const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Mezcla una lista (sin cambiar la original). */
export function mezclar<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
