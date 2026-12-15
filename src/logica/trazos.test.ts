import { describe, it, expect } from 'vitest';
import { TRAZOS, avanzar, largos, completo, cercaDe, type Punto } from './trazos';

function recorrer(t: Punto[], desvio = 0) {
  const L = largos(t);
  let a = 0;
  for (const p of t) a = avanzar(t, L, a, [p[0] + desvio, p[1]]).avance;
  return completo(L, a);
}

describe('Camino de la letra', () => {
  it('hay trazos para l, m, L y M', () => {
    for (const k of ['l', 'm', 'L', 'M', 'a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U']) expect(TRAZOS[k].length).toBeGreaterThan(0);
  });
  it('seguir el trazo lo completa, aun con un dedo algo desviado', () => {
    for (const trazos of Object.values(TRAZOS)) for (const t of trazos) {
      expect(recorrer(t)).toBe(true);
      expect(recorrer(t, 9)).toBe(true);
    }
  });
  it('en dirección contraria no avanza', () => {
    const t = TRAZOS.l[0];
    const L = largos(t);
    let a = 0;
    for (const p of [...t].reverse()) a = avanzar(t, L, a, p).avance;
    expect(completo(L, a)).toBe(false);
  });
  it('no se puede saltar al final', () => {
    const t = TRAZOS.l[0];
    const L = largos(t);
    expect(avanzar(t, L, 0, t[t.length - 1]).avance).toBe(0);
  });
  it('lejos del camino no avanza', () => {
    const t = TRAZOS.l[0];
    const L = largos(t);
    expect(avanzar(t, L, 0, [90, 12]).enCamino).toBe(false);
  });
  it('hay que empezar en el punto', () => {
    const t = TRAZOS.m[1];
    const L = largos(t);
    expect(cercaDe(t, L, 0, t[0])).toBe(true);
    expect(cercaDe(t, L, 0, t[t.length - 1])).toBe(false);
  });
});
