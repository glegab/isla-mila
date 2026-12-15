import { describe, it, expect } from 'vitest';
import { generarLeccion, elegirObjetivos, opcionesPesca, palabrasLeibles, type Contexto } from './generador';
import { calcularEstado, type IntentoBasico } from './adaptacion';
import { mundoMinimo } from './progresion';
import { tieneDibujo } from '../arte/Dibujos';
import { requisitos } from './catalogo';
import { unir } from './lecciones';

const DIA = 86_400_000;
const T0 = new Date(2026, 0, 5, 10).getTime();
const todo = (id: string) => id.length >= 0;
/** n aciertos de una unidad repartidos en 2 días (la deja dominada). */
const dominar = (u: string): IntentoBasico[] =>
  Array.from({ length: 10 }, (_, i) => ({ unidad: u, actividad: 'pesca', primerIntento: true, ms: 1000, fecha: T0 + (i < 5 ? 0 : DIA) + i * 1000 }));
const ctx = (intentos: IntentoBasico[], ahora = T0 + 2 * DIA, grabada = todo): Contexto =>
  ({ estado: calcularEstado(intentos, ['a', 'e', 'i', 'o', 'u', 'l', 'm']), ahora, grabada });

describe('generador de lecciones', () => {
  it('8 a 10 interacciones en todos los mundos y números', () => {
    for (const m of [1, 2, 3]) for (let n = 0; n < 30; n++) {
      const l = generarLeccion(m, n, ctx([...dominar('a'), ...dominar('o')]));
      expect(l.actividades.length, `${m}-${n}`).toBeGreaterThanOrEqual(8);
      expect(l.actividades.length, `${m}-${n}`).toBeLessThanOrEqual(10);
    }
  });
  it('es repetible: la misma lección sale igual', () => {
    const c = ctx(dominar('a'));
    expect(generarLeccion(3, 7, c)).toEqual(generarLeccion(3, 7, c));
  });
  it('todo lo que se lee es decodificable y tiene dibujo', () => {
    for (let n = 0; n < 40; n++) for (const a of generarLeccion(3, n, ctx(dominar('l'))).actividades) {
      if (a.tipo === 'lee') { const ls = a.opciones.map((o) => o.toLowerCase()); expect(ls.includes('mila') && ls.includes('mamá')).toBe(false); expect(mundoMinimo(a.texto).mundo).toBeLessThanOrEqual(3); a.opciones.forEach((o) => expect(tieneDibujo(o), o).toBe(true)); expect(a.opciones).toContain(a.texto); }
      if (a.tipo === 'arma') { expect(mundoMinimo(a.palabra).mundo).toBeLessThanOrEqual(3); expect(tieneDibujo(a.palabra)).toBe(true); }
      if (a.tipo === 'puente') expect(mundoMinimo(unir(a.partes)).mundo).toBeLessThanOrEqual(3);
      if (a.tipo === 'pesca') expect(a.opciones).toContain(a.sonido);
    }
    expect(palabrasLeibles(2)).toEqual([]);
  });
  it('solo usa grabaciones que existen', () => {
    const grabada = (id: string) => ['sonido:a', 'sonido:e', 'sonido:o', 'sonido:m', 'sonido:l'].includes(id);
    for (let n = 0; n < 20; n++) for (const a of generarLeccion(3, n, ctx([], T0, grabada)).actividades) {
      for (const r of requisitos(a)) expect(grabada(r), r).toBe(true);
      expect(a.tipo).not.toBe('puente'); // no hay sílabas grabadas
    }
  });
  it('mezcla ~70 % conocido y ~30 % nuevo o frágil', () => {
    const c = ctx([...dominar('a'), ...dominar('e'), ...dominar('i'), ...dominar('o')], T0 + DIA / 2);
    const o = elegirObjetivos(['a', 'e', 'i', 'o', 'u'], c, 6, () => 0.5);
    expect(o.repaso).toEqual([]);
    expect(o.nuevos).toEqual(['u', 'u']);
    expect(o.practica.length).toBe(4);
    expect(o.practica.every((u) => u !== 'u')).toBe(true);
  });
  it('el repaso que vence hoy va primero', () => {
    const c = ctx(dominar('a'), T0 + 3 * DIA);
    const l = generarLeccion(2, 1, c);
    expect(l.actividades[0]).toMatchObject({ tipo: 'pesca', sonido: 'a' });
  });
  it('m y n no se muestran juntas mientras alguna no esté firme', () => {
    const c = ctx([]);
    for (let s = 0; s < 50; s++) {
      let k = s;
      const ops = opcionesPesca('m', ['m', 'n', 'a'], c, () => ((k = (k * 9301 + 49297) % 233280) / 233280));
      expect(ops).not.toContain('n');
    }
  });
  it('el mundo 1 solo escucha: ¿Quién suena así? y Saltos', () => {
    const l = generarLeccion(1, 3, ctx([]));
    expect(new Set(l.actividades.map((a) => a.tipo))).toEqual(new Set(['quien', 'saltos']));
  });
});
