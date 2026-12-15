// Decide qué toca hoy: el diagnóstico (la primera vez), la próxima lección
// escrita del mundo actual o, si ya se hicieron, una lección de práctica generada.
import { calcularEstado, dominada, type Estado, type IntentoBasico } from './adaptacion';
import { MUNDOS_CONTENIDO, ULTIMO_MUNDO, contenidoDe, mundoDeLeccion, type Leccion } from './lecciones';
import { generarLeccion, type Contexto } from './generador';

export interface Diagnostico { inicio: number; conocidas: Record<string, number>; fecha: number; automatico?: boolean }

export interface DatosPlan {
  leccionesHechas: string[];
  intentos: IntentoBasico[];
  leccionesCompletadas: number;
  diagnostico?: Diagnostico;
  migrado?: boolean;
}

/** Todas las unidades de los mundos con contenido. */
export const UNIDADES = MUNDOS_CONTENIDO.flatMap((m) => m.unidades);

export const estadoDe = (p: DatosPlan): Estado => calcularEstado(p.intentos, UNIDADES, p.diagnostico?.conocidas ?? {});

/** Quien ya jugaba el mundo 3 antes de esta versión: se le asume el oído y las vocales. */
export function migrar<T extends DatosPlan>(p: T, ahora: number): T {
  if (p.migrado) return p;
  if (p.diagnostico || !p.leccionesHechas.some((l) => l.startsWith('3-'))) return { ...p, migrado: true };
  const conocidas: Record<string, number> = {};
  for (const u of [...contenidoDe(1).unidades, ...contenidoDe(2).unidades]) conocidas[u] = ahora;
  return { ...p, migrado: true, diagnostico: { inicio: 3, conocidas, fecha: ahora, automatico: true } };
}

/** ¿Está completo un mundo? Lecciones escritas hechas y sus unidades dominadas. */
export function mundoCompleto(m: number, p: DatosPlan, e: Estado = estadoDe(p)): boolean {
  if (p.diagnostico && m < p.diagnostico.inicio) return true;
  const c = contenidoDe(m);
  return c.lecciones.every((l) => p.leccionesHechas.includes(l.id)) && c.unidades.every((u) => dominada(e, u));
}

/** El mundo en que está: el primero sin completar (desde el que indicó el diagnóstico). */
export function mundoActual(p: DatosPlan, e: Estado = estadoDe(p)): number {
  for (const c of MUNDOS_CONTENIDO) if (!mundoCompleto(c.id, p, e)) return c.id;
  return ULTIMO_MUNDO;
}

/** Ruta de lo que toca: 'diagnostico' o 'leccion/<id>'. */
export function siguiente(p: DatosPlan): string {
  if (!p.diagnostico) return 'diagnostico';
  const m = mundoActual(p);
  const pendiente = contenidoDe(m).lecciones.find((l) => !p.leccionesHechas.includes(l.id));
  if (pendiente) return 'leccion/' + pendiente.id;
  return `leccion/p-${m}-${p.leccionesCompletadas}`;
}

/** Busca una lección escrita o genera la de práctica. */
export function obtenerLeccion(id: string, ctx: Contexto): Leccion {
  const escrita = MUNDOS_CONTENIDO.flatMap((m) => m.lecciones).find((l) => l.id === id);
  if (escrita) return escrita;
  const [, , n] = id.split('-');
  return generarLeccion(mundoDeLeccion(id), Number(n) || 0, ctx);
}
