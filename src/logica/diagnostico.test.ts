import { describe, it, expect } from 'vitest';
import { decidir, preguntasOido, preguntasVocales, sigueConConsonantes, type Respuesta } from './diagnostico';
import { tieneDibujo } from '../arte/Dibujos';

const oido = (bien: number): Respuesta[] => preguntasOido().map((p, i) => ({ pregunta: p, acierto: i < bien }));
const vocales = (sabe: string[]): Respuesta[] => preguntasVocales(['a', 'e', 'i', 'o', 'u']).map((p) => ({ pregunta: p, acierto: p.tipo === 'letra' && sabe.includes(p.sonido) }));

describe('diagnóstico', () => {
  it('3 preguntas de oído con dibujos y 2 rondas por vocal grabada', () => {
    expect(preguntasOido().length).toBe(3);
    for (const p of preguntasOido()) if (p.tipo === 'oido') p.opciones.forEach((o) => expect(tieneDibujo(o)).toBe(true));
    expect(preguntasVocales(['a', 'o']).length).toBe(4);
    expect(preguntasVocales([]).length).toBe(0);
    for (const p of preguntasVocales(['a', 'e', 'i', 'o', 'u'])) if (p.tipo === 'letra') { expect(p.opciones).toContain(p.sonido); expect(p.opciones.length).toBe(3); }
  });
  it('si el oído falla, empieza en el mundo 1', () => {
    expect(decidir([...oido(1), ...vocales(['a', 'e', 'i', 'o', 'u'])], 0).inicio).toBe(1);
  });
  it('con oído y algunas vocales, mundo 2 con esas vocales conocidas', () => {
    const d = decidir([...oido(3), ...vocales(['a', 'o'])], 5);
    expect(d.inicio).toBe(2);
    expect(Object.keys(d.conocidas).sort()).toEqual(['a', 'o', 'oido:inicio', 'oido:rima', 'oido:silabas']);
  });
  it('con todas las vocales, sigue con l y m y empieza en el mundo 3', () => {
    const r = [...oido(2), ...vocales(['a', 'e', 'i', 'o', 'u'])];
    expect(sigueConConsonantes(r)).toBe(true);
    expect(decidir(r, 0).inicio).toBe(3);
  });
  it('acertar solo una de las dos rondas no cuenta como conocida (puede ser azar)', () => {
    const r = preguntasVocales(['a']).map((p, i) => ({ pregunta: p, acierto: i === 0 }));
    expect(decidir([...oido(3), ...r], 0).conocidas.a).toBeUndefined();
  });
});
