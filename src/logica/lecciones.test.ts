import { describe, it, expect } from 'vitest';
import { LECCIONES, LIBROS, MUNDOS_CONTENIDO, PRACTICA_OIDO, mundoDeLeccion, unir } from './lecciones';
import { contarSilabas } from './grafemas';
import { PARTES } from '../arte/Escena';
import instrucciones from '../contenido/instrucciones.json';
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
  it('cada lección solo lee y pesca lo enseñado hasta su propio mundo', () => {
    for (const l of LECCIONES) for (const a of l.actividades) {
      const m = mundoDeLeccion(l.id);
      const textos = a.tipo === 'lee' ? [a.texto] : a.tipo === 'puente' ? [unir(a.partes)] : a.tipo === 'arma' ? [a.palabra]
        : a.tipo === 'pesca' ? a.opciones : a.tipo === 'presenta' || a.tipo === 'camino' ? [a.letra.toLowerCase()] : [];
      for (const t of textos) expect(mundoMinimo(t).mundo, `${l.id}: ${t}`).toBeLessThanOrEqual(m);
    }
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
      if (a.tipo === 'quien') { expect(a.opciones).toContain(a.correcta); expect(a.opciones.length).toBeLessThanOrEqual(4); a.opciones.forEach((o) => expect(tieneDibujo(o), o).toBe(true)); }
      if (a.tipo === 'saltos') { expect(a.silabas.join('')).toBe(a.palabra); expect(a.silabas.length).toBe(contarSilabas(a.palabra)); }
    }
  });
  it('la práctica de oído es coherente', () => {
    for (const q of [...PRACTICA_OIDO.inicio, ...PRACTICA_OIDO.rima]) { expect(q.opciones).toContain(q.correcta); q.opciones.forEach((o) => expect(tieneDibujo(o), o).toBe(true)); }
    const escritas = LECCIONES.flatMap((l) => l.actividades).filter((a) => a.tipo === 'quien');
    for (const q of [...PRACTICA_OIDO.inicio, ...escritas.filter((a) => a.modo === 'inicio')]) {
      // la correcta empieza con el mismo sonido que el modelo; las demás no
      const ini = (w: string) => w.normalize('NFD')[0];
      expect(ini(q.correcta), q.modelo).toBe(ini(q.modelo));
      q.opciones.filter((o) => o !== q.correcta).forEach((o) => expect(ini(o), `${q.modelo}/${o}`).not.toBe(ini(q.modelo)));
    }
    for (const q of [...PRACTICA_OIDO.rima, ...escritas.filter((a) => a.modo === 'rima')]) {
      const fin = (w: string) => w.normalize('NFD').replace(/\p{M}/gu, '').slice(contarSilabas(w) === 1 ? -2 : -3);
      expect(fin(q.correcta), q.modelo).toBe(fin(q.modelo));
      q.opciones.filter((o) => o !== q.correcta).forEach((o) => expect(fin(o)).not.toBe(fin(q.modelo)));
    }
    for (const q of PRACTICA_OIDO.silabas) { expect(q.silabas.join('')).toBe(q.palabra); expect(q.silabas.length).toBe(contarSilabas(q.palabra)); }
  });
  it('cada parte de la isla se pinta en alguna lección, una sola vez', () => {
    const pintas = LECCIONES.flatMap((l) => l.pinta ?? []);
    expect(new Set(pintas).size).toBe(pintas.length);
    expect([...pintas].sort()).toEqual([...PARTES].sort());
  });
  it('cada mundo tiene misiones y las instrucciones usadas existen', () => {
    for (const m of MUNDOS_CONTENIDO) expect(m.misiones.length).toBeGreaterThan(0);
    for (const k of ['quien_inicio_sonido', 'quien_inicio_palabra', 'quien_rima', 'quien_bien', 'rima_bien', 'saltos', 'saltos_bien', 'saltos_otra', 'arma', 'arma_bien', 'diagnostico_inicio', 'diagnostico_listo'])
      expect((instrucciones as Record<string, string>)[k], k).toBeTruthy();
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
      // (el mundo 1 y 2 también: 8 a 10)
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
