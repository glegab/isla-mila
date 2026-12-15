import { describe, it, expect } from 'vitest';
import { LECCIONES, LIBROS, unir } from './lecciones';
import { mundoMinimo } from './progresion';
import { tieneDibujo } from '../arte/Dibujos';
import { TRAZOS } from './trazos';
import { CATALOGO, ITEM, requisitos } from './catalogo';

const textosLeidos: string[] = [];
for (const l of LECCIONES) for (const a of l.actividades) {
  if (a.tipo === 'lee') textosLeidos.push(a.texto);
  if (a.tipo === 'puente') textosLeidos.push(unir(a.partes), ...(a.palabra ? [a.palabra] : []));
  if (a.tipo === 'libro') { const b = LIBROS[a.libro]; textosLeidos.push(b.titulo, ...b.paginas.map((p) => p.texto)); }
}

describe('mundo 3: contenido', () => {
  it('todo lo que se lee es decodificable con lo enseñado hasta el mundo 3', () => {
    const malos = textosLeidos.filter((t) => mundoMinimo(t).mundo > 3);
    expect(malos).toEqual([]);
  });
  it('cada lectura tiene su dibujo y la respuesta está entre las opciones', () => {
    for (const l of LECCIONES) for (const a of l.actividades) {
      if (a.tipo === 'lee') {
        expect(a.opciones).toContain(a.texto);
        expect(a.opciones.length).toBeLessThanOrEqual(4);
        for (const o of a.opciones) expect(tieneDibujo(o), o).toBe(true);
      }
      if (a.tipo === 'pesca') { expect(a.opciones).toContain(a.sonido); expect(a.opciones.length).toBeLessThanOrEqual(4); }
      if (a.tipo === 'camino') expect(TRAZOS[a.letra], a.letra).toBeDefined();
      if (a.tipo === 'puente' && a.palabra) { expect(unir(a.partes)).toBe(a.palabra); expect(tieneDibujo(a.palabra)).toBe(true); }
      if (a.tipo === 'presenta') expect(tieneDibujo(a.ejemplo)).toBe(true);
    }
  });
  it('el minilibro tiene 4 a 6 páginas con dibujo y una pregunta', () => {
    for (const b of Object.values(LIBROS)) {
      expect(b.paginas.length).toBeGreaterThanOrEqual(4);
      expect(b.paginas.length).toBeLessThanOrEqual(6);
      for (const p of b.paginas) expect(tieneDibujo(p.dibujo), p.dibujo).toBe(true);
      expect(b.pregunta.opciones).toContain(b.pregunta.correcta);
    }
  });
  it('lecciones de 8 a 10 interacciones (salvo la del cuento)', () => {
    for (const l of LECCIONES.filter((x) => x.id !== '3-5')) {
      expect(l.actividades.length).toBeGreaterThanOrEqual(8);
      expect(l.actividades.length).toBeLessThanOrEqual(10);
    }
  });
  it('todas las grabaciones imprescindibles están en el Estudio de voz', () => {
    for (const l of LECCIONES) for (const a of l.actividades) for (const r of requisitos(a)) {
      expect(ITEM.get(r)?.imprescindible, r).toBe(true);
    }
    const imp = CATALOGO.filter((i) => i.imprescindible).map((i) => i.id);
    expect(imp.length).toBeLessThan(25);
  });
  it('el nombre de Mila se puede leer al terminar el mundo 3', () => {
    expect(mundoMinimo('Mila').mundo).toBe(3);
  });
});
