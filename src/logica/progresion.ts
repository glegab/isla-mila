import datos from '../contenido/progresion.json';
import banco from '../contenido/palabras.json';
import { unidadesDe, type Unidad } from './grafemas';

export interface Mundo {
  id: number;
  nombre: string;
  tipo?: string;
  ensena: Unidad[];
  colores: string[];
}

export const MUNDOS: Mundo[] = datos.mundos;

export interface Contenido {
  palabras: string[];
  frases: string[];
}

export const BANCO = banco as unknown as Record<string, Contenido>;

/** En qué mundo se enseña cada unidad, según el orden configurado. */
export function mapaDeUnidades(mundos: Mundo[] = MUNDOS): Map<Unidad, number> {
  const m = new Map<Unidad, number>();
  for (const mundo of mundos) for (const u of mundo.ensena) m.set(u, mundo.id);
  return m;
}

/** Primer mundo en que un texto es leíble. Infinity si usa algo que nunca se enseña. */
export function mundoMinimo(texto: string, mapa = mapaDeUnidades()): { mundo: number; faltan: Unidad[] } {
  let max = 0;
  const faltan: Unidad[] = [];
  for (const u of unidadesDe(texto)) {
    const m = mapa.get(u);
    if (m === undefined) faltan.push(u);
    else max = Math.max(max, m);
  }
  return { mundo: faltan.length ? Infinity : max, faltan };
}
