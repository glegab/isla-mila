// Diagnóstico inicial (~3 minutos): oído, vocales y luego l y m.
// Sin corrección: se agradece igual acierte o no. Decide el mundo de inicio.
import { PRACTICA_OIDO } from './lecciones';

export type PreguntaDiag =
  | { tipo: 'oido'; modelo: string; opciones: string[]; correcta: string }
  | { tipo: 'letra'; sonido: string; opciones: string[] };

const VOCALES = ['a', 'e', 'i', 'o', 'u'];

/** Preguntas de oído (con palabras: no requieren grabaciones). */
export const preguntasOido = (): PreguntaDiag[] =>
  PRACTICA_OIDO.inicio.filter((q) => !q.sonido).slice(0, 3).map((q) => ({ tipo: 'oido', modelo: q.modelo, opciones: q.opciones, correcta: q.correcta }));

/** Dos rondas por letra, con opciones distintas cada vez. */
export function preguntasLetras(letras: string[], grupo: string[]): PreguntaDiag[] {
  const r: PreguntaDiag[] = [];
  for (const ronda of [0, 1]) for (const [i, l] of letras.entries()) {
    const otras = grupo.filter((x) => x !== l);
    const a = otras[(i + ronda) % otras.length];
    const b = otras[(i + ronda + 2) % otras.length];
    r.push({ tipo: 'letra', sonido: l, opciones: [...new Set([l, a, b])] });
  }
  return r;
}
export const preguntasVocales = (grabadas: string[]) => preguntasLetras(VOCALES.filter((v) => grabadas.includes(v)), VOCALES);

export interface Respuesta { pregunta: PreguntaDiag; acierto: boolean }

/** Letras conocidas: las acertadas en las dos rondas. */
export function conocidasDe(rs: Respuesta[]): string[] {
  const porLetra = new Map<string, boolean[]>();
  for (const r of rs) if (r.pregunta.tipo === 'letra') porLetra.set(r.pregunta.sonido, [...(porLetra.get(r.pregunta.sonido) ?? []), r.acierto]);
  return [...porLetra].filter(([, xs]) => xs.length >= 2 && xs.every(Boolean)).map(([l]) => l);
}

/** Decide el mundo de inicio y las unidades que ya se saben. */
export function decidir(rs: Respuesta[], ahora: number): { inicio: number; conocidas: Record<string, number> } {
  const oido = rs.filter((r) => r.pregunta.tipo === 'oido');
  const oidoBien = oido.filter((r) => r.acierto).length >= Math.ceil((oido.length * 2) / 3);
  const letras = conocidasDe(rs);
  const conocidas: Record<string, number> = {};
  if (oidoBien) for (const u of ['oido:inicio', 'oido:rima', 'oido:silabas']) conocidas[u] = ahora;
  for (const l of letras) conocidas[l] = ahora;
  const vocales = VOCALES.every((v) => letras.includes(v));
  return { inicio: !oidoBien ? 1 : vocales ? 3 : 2, conocidas };
}

/** ¿Se sigue con l y m? Solo si ya sabe todas las vocales. */
export const sigueConConsonantes = (rs: Respuesta[]) => VOCALES.every((v) => conocidasDe(rs).includes(v));
