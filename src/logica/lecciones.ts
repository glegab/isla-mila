import mundo3 from '../contenido/mundo3.json';

export type Actividad =
  | { tipo: 'pesca'; sonido: string; opciones: string[] }
  | { tipo: 'presenta'; letra: string; ejemplo: string }
  | { tipo: 'camino'; letra: string }
  | { tipo: 'puente'; partes: string[]; palabra?: string; modo: 'muestra' | 'juntas' | 'sola' }
  | { tipo: 'lee'; texto: string; opciones: string[] }
  | { tipo: 'libro'; libro: string }
  | { tipo: 'fiesta' };

export interface Leccion { id: string; nueva: string; actividades: Actividad[] }
export interface Libro {
  titulo: string;
  paginas: { texto: string; dibujo: string }[];
  pregunta: { instruccion: string; opciones: string[]; correcta: string };
}

export const LECCIONES = mundo3.lecciones as Leccion[];
export const LIBROS = mundo3.libros as Record<string, Libro>;
export const MISIONES: string[] = mundo3.misiones;

/** La sílaba que resulta de unir las partes de un puente (m + a = ma). */
export const unir = (partes: string[]) => partes.join('');
