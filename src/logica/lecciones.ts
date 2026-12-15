import mundo1 from '../contenido/mundo1.json';
import mundo2 from '../contenido/mundo2.json';
import mundo3 from '../contenido/mundo3.json';
import type { Parte } from '../arte/Escena';

export type Actividad =
  | { tipo: 'pesca'; sonido: string; opciones: string[] }
  | { tipo: 'presenta'; letra: string; ejemplo: string }
  | { tipo: 'camino'; letra: string }
  | { tipo: 'puente'; partes: string[]; palabra?: string; modo: 'muestra' | 'juntas' | 'sola' }
  | { tipo: 'lee'; texto: string; opciones: string[] }
  | { tipo: 'libro'; libro: string }
  | { tipo: 'fiesta' }
  // ¿Quién suena así? Se escucha (no se lee): sonido inicial o rima, con dibujos.
  | { tipo: 'quien'; modo: 'inicio' | 'rima'; modelo: string; sonido?: string; opciones: string[]; correcta: string }
  // Saltos de sílabas: una piedra por cada pedacito de la palabra.
  | { tipo: 'saltos'; palabra: string; silabas: string[] }
  // Arma la palabra: se escucha y se arma con fichas de letras.
  | { tipo: 'arma'; palabra: string; extra?: string };

export interface Leccion { id: string; nueva: string; actividades: Actividad[]; pinta?: Parte[] }
export interface Libro {
  titulo: string;
  paginas: { texto: string; dibujo: string }[];
  pregunta: { instruccion: string; opciones: string[]; correcta: string };
}

export interface MundoContenido { id: number; unidades: string[]; lecciones: Leccion[]; misiones: string[] }

/** Mundos que ya tienen lecciones escritas a mano (los demás llegan en fases siguientes). */
export const MUNDOS_CONTENIDO: MundoContenido[] = [
  { id: 1, ...(mundo1 as unknown as Omit<MundoContenido, 'id'>) },
  { id: 2, ...(mundo2 as unknown as Omit<MundoContenido, 'id'>) },
  { id: 3, ...(mundo3 as unknown as Omit<MundoContenido, 'id'>) },
];
export const ULTIMO_MUNDO = MUNDOS_CONTENIDO[MUNDOS_CONTENIDO.length - 1].id;
export const contenidoDe = (m: number) => MUNDOS_CONTENIDO.find((x) => x.id === m) ?? MUNDOS_CONTENIDO[MUNDOS_CONTENIDO.length - 1];

/** Práctica del mundo 1 (oído), para las lecciones generadas. */
export const PRACTICA_OIDO = (mundo1 as unknown as { practica: {
  inicio: { modelo: string; sonido?: string; opciones: string[]; correcta: string }[];
  rima: { modelo: string; opciones: string[]; correcta: string }[];
  silabas: { palabra: string; silabas: string[] }[];
} }).practica;

export const LECCIONES: Leccion[] = MUNDOS_CONTENIDO.flatMap((m) => m.lecciones);
export const LIBROS = mundo3.libros as Record<string, Libro>;
export const MISIONES: string[] = MUNDOS_CONTENIDO.flatMap((m) => m.misiones);

/** Mundo al que pertenece una lección: '3-2' → 3, 'p-2-7' → 2. */
export const mundoDeLeccion = (id: string) => Number(id.startsWith('p-') ? id.split('-')[1] : id.split('-')[0]) || 1;

/** La sílaba que resulta de unir las partes de un puente (m + a = ma). */
export const unir = (partes: string[]) => partes.join('');
