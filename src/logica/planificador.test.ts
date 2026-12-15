import { describe, it, expect } from 'vitest';
import { migrar, mundoActual, siguiente, obtenerLeccion, type DatosPlan } from './planificador';
import type { IntentoBasico } from './adaptacion';
import { calcularEstado } from './adaptacion';

const DIA = 86_400_000;
const T0 = new Date(2026, 0, 5, 10).getTime();
const dominar = (u: string): IntentoBasico[] =>
  Array.from({ length: 10 }, (_, i) => ({ unidad: u, actividad: 'quien', primerIntento: true, ms: 900, fecha: T0 + (i < 5 ? 0 : DIA) + i }));
const base = (x: Partial<DatosPlan> = {}): DatosPlan => ({ leccionesHechas: [], intentos: [], leccionesCompletadas: 0, ...x });

describe('planificador', () => {
  it('la primera vez toca el diagnóstico', () => {
    expect(siguiente(base())).toBe('diagnostico');
  });
  it('tras el diagnóstico empieza en el mundo indicado', () => {
    expect(siguiente(base({ diagnostico: { inicio: 1, conocidas: {}, fecha: T0 } }))).toBe('leccion/1-1');
    expect(siguiente(base({ diagnostico: { inicio: 2, conocidas: {}, fecha: T0 } }))).toBe('leccion/2-1');
  });
  it('hechas las lecciones, sigue practicando hasta dominar', () => {
    const p = base({ diagnostico: { inicio: 1, conocidas: {}, fecha: T0 }, leccionesHechas: ['1-1', '1-2', '1-3'], leccionesCompletadas: 3 });
    expect(siguiente(p)).toBe('leccion/p-1-3');
    const q = { ...p, intentos: [...dominar('oido:inicio'), ...dominar('oido:rima'), ...dominar('oido:silabas')] };
    expect(mundoActual(q)).toBe(2);
    expect(siguiente(q)).toBe('leccion/2-1');
  });
  it('quien ya jugaba el mundo 3 sigue ahí, sin diagnóstico', () => {
    const p = migrar(base({ leccionesHechas: ['3-1', '3-2'] }), T0);
    expect(p.diagnostico?.inicio).toBe(3);
    expect(p.diagnostico?.conocidas.a).toBe(T0);
    expect(siguiente(p)).toBe('leccion/3-3');
    expect(migrar(base(), T0).diagnostico).toBeUndefined();
    // si después se pide repetir el juego inicial, no se vuelve a saltar
    expect(migrar({ ...p, diagnostico: undefined }, T0).diagnostico).toBeUndefined();
  });
  it('obtiene lecciones escritas y generadas', () => {
    const ctx = { estado: calcularEstado([], []), ahora: T0, grabada: () => true };
    expect(obtenerLeccion('2-1', ctx).id).toBe('2-1');
    const g = obtenerLeccion('p-3-4', ctx);
    expect(g.id).toBe('p-3-4');
    expect(g.actividades.length).toBeGreaterThanOrEqual(8);
  });
});
