import { describe, it, expect } from 'vitest';
import { empezarLeccion, estadoSesion, terminarLeccion } from './sesion';

const MIN = 60_000;
describe('sesión', () => {
  it('máximo 3 lecciones y luego duerme', () => {
    let s = empezarLeccion(undefined, 0);
    let r = terminarLeccion(s, 3 * MIN); expect(r.dormir).toBe(false);
    s = empezarLeccion(r.sesion, 4 * MIN); r = terminarLeccion(s, 7 * MIN); expect(r.dormir).toBe(false);
    s = empezarLeccion(r.sesion, 8 * MIN); r = terminarLeccion(s, 11 * MIN); expect(r.dormir).toBe(true);
    expect(estadoSesion(r.sesion, 12 * MIN).tipo).toBe('durmiendo');
    expect(estadoSesion(r.sesion, 11 * MIN + 2 * 60 * MIN).tipo).toBe('libre');
  });
  it('a los 15 minutos duerme aunque falten lecciones', () => {
    const s = empezarLeccion(undefined, 0);
    expect(terminarLeccion(s, 16 * MIN).dormir).toBe(true);
  });
  it('una sesión abandonada no cuenta', () => {
    const s = empezarLeccion(undefined, 0);
    const r = terminarLeccion(s, 3 * MIN);
    expect(estadoSesion(r.sesion, 60 * MIN).tipo).toBe('libre');
    expect(empezarLeccion(r.sesion, 60 * MIN).lecciones).toBe(0);
  });
});
