import { describe, it, expect } from 'vitest';
import { analizar, nivel } from './grafemas';
import { BANCO, MUNDOS, mapaDeUnidades, mundoMinimo } from './progresion';

const mapa = mapaDeUnidades();

describe('regla de decodificabilidad', () => {
  for (const [id, contenido] of Object.entries(BANCO)) {
    if (id.startsWith('_')) continue;
    const n = Number(id);
    it(`mundo ${n}: ninguna palabra ni frase usa letras aún no enseñadas`, () => {
      const problemas: string[] = [];
      for (const texto of [...contenido.palabras, ...contenido.frases]) {
        const { mundo, faltan } = mundoMinimo(texto, mapa);
        if (faltan.length) problemas.push(`"${texto}" usa algo que no se enseña en ningún mundo: ${faltan.join(', ')}`);
        else if (mundo > n) problemas.push(`"${texto}" está en el mundo ${n} pero necesita el mundo ${mundo}`);
      }
      expect(problemas).toEqual([]);
    });
    it(`mundo ${n}: cada palabra practica algo nuevo de su mundo`, () => {
      const nuevas = new Set(MUNDOS.find((m) => m.id === n)!.ensena);
      const sinNada = contenido.palabras.filter((p) => ![...analizar(p)].some((g) => nuevas.has(g.unidad) || (g.grupo && nuevas.has(g.grupo))));
      expect(sinNada).toEqual([]);
    });
    it(`mundo ${n}: tiene unas 20 palabras y alguna frase`, () => {
      expect(contenido.palabras.length).toBeGreaterThanOrEqual(20);
      expect(contenido.frases.length).toBeGreaterThanOrEqual(1);
      expect(new Set(contenido.palabras).size).toBe(contenido.palabras.length);
    });
  }
});

describe('análisis de grafemas (español de Chile)', () => {
  const u = (p: string) => analizar(p).map((g) => g.unidad).join(' ');
  it('dígrafos y valores según contexto', () => {
    expect(u('queso')).toBe('qu e s o');
    expect(u('guitarra')).toBe('gue-gui i t a rr a');
    expect(u('cocina')).toBe('c-dura o c-suave i n a');
    expect(u('gemelo')).toBe('g-suave e m e l o');
    expect(u('ratón')).toBe('r-fuerte a t o n');
    expect(u('pera')).toBe('p e r-suave a');
    expect(u('chancho')).toBe('ch a n ch o');
    expect(u('yoyo')).toBe('y-consonante o y-consonante o');
    expect(u('y')).toBe('y-vocal');
    expect(u('mamá')).toBe('m a m a');
  });
  it('grupos consonánticos', () => {
    expect(analizar('tren')[0].grupo).toBe('grupo-tr');
    expect(analizar('flor')[0].grupo).toBe('grupo-fl');
    expect(analizar('perla').some((g) => g.grupo)).toBe(false);
  });
  it('las frases de muestra quedan en su mundo', () => {
    expect(mundoMinimo('Mi mamá ama a Mila.').mundo).toBe(3);
    expect(mundoMinimo('El perro corre a la casa.').mundo).toBe(8);
    expect(mundoMinimo('El tren trae flores y libros.').mundo).toBe(14);
  });
  it('nivel de dificultad dentro del mundo', () => {
    expect(nivel('mapa')).toBe(1);
    expect(nivel('sol')).toBe(2);
    expect(nivel('elefante')).toBe(3);
    expect(nivel('pulpo')).toBe(3);
  });
  it('la prueba detecta una palabra adelantada', () => {
    expect(mundoMinimo('perro').mundo).toBe(8);
    expect(mundoMinimo('pingüino').mundo).toBe(Infinity);
  });
});
