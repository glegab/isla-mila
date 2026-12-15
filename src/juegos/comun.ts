import type { Actividad } from '../logica/lecciones';
import { contexto } from '../voz/audio';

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

/** "Tok" suave de piedra (sin grabación: es un efecto, no un sonido del habla). */
export function tok(agudo = false) {
  try {
    const c = contexto();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(agudo ? 660 : 440, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(agudo ? 440 : 260, c.currentTime + 0.12);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.16);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + 0.18);
  } catch { /* sin audio */ }
}
