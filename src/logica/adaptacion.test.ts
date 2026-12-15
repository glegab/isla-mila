import { describe, it, expect } from 'vitest';
import { calcularUnidad, calcularEstado, puedenIrJuntas, tocaRepaso, type IntentoBasico } from './adaptacion';

const DIA = 86_400_000;
const T0 = new Date(2026, 0, 5, 10).getTime();
const intento = (fecha: number, ok = true, unidad = 'm', confusion?: string): IntentoBasico =>
  ({ unidad, actividad: 'pesca', primerIntento: ok, ms: 1000, fecha, confusion });
const serie = (desde: number, n: number, ok = true, unidad = 'm') => Array.from({ length: n }, (_, k) => intento(desde + k * 60_000, ok, unidad));

describe('dominio', () => {
  it('10 de 10 en un solo día no basta: hacen falta 2 días distintos', () => {
    expect(calcularUnidad('m', serie(T0, 10)).estado).toBe('practica');
    expect(calcularUnidad('m', [...serie(T0, 5), ...serie(T0 + DIA, 5)]).estado).toBe('dominada');
  });
  it('9 de 10 a la primera en 2 días sí basta; 8 de 10 no', () => {
    const nueve = [...serie(T0, 4), intento(T0 + 10 * 60_000, false), ...serie(T0 + DIA, 5)];
    expect(calcularUnidad('m', nueve).estado).toBe('dominada');
    const ocho = [...serie(T0, 3), intento(T0 + 5 * 60_000, false), intento(T0 + 6 * 60_000, false), ...serie(T0 + DIA, 5)];
    expect(calcularUnidad('m', ocho).estado).toBe('practica');
  });
  it('sin intentos es nueva', () => {
    expect(calcularUnidad('m', []).estado).toBe('nueva');
  });
  it('registra con qué letra la confunde', () => {
    const f = calcularUnidad('m', [intento(T0, false, 'm', 'n'), intento(T0 + 1, false, 'm', 'n'), intento(T0 + 2, false, 'm', 'l')]);
    expect(f.confusiones).toEqual({ n: 2, l: 1 });
  });
});

describe('repaso espaciado (1, 3, 7 y 14 días)', () => {
  const dominio = [...serie(T0, 5), ...serie(T0 + DIA, 5)];
  const fin = T0 + DIA + 4 * 60_000;
  it('al dominar, el primer repaso toca al día siguiente', () => {
    const f = calcularUnidad('m', dominio);
    expect(f.proximoRepaso).toBe(fin + DIA);
  });
  it('cada repaso acertado alarga el plazo: 3, 7, 14 días', () => {
    let xs = [...dominio];
    let t = fin + DIA;
    for (const plazo of [3, 7, 14]) {
      xs = [...xs, intento(t)];
      const f = calcularUnidad('m', xs);
      expect(f.proximoRepaso).toBe(t + plazo * DIA);
      t += plazo * DIA;
    }
  });
  it('fallar un repaso la vuelve frágil; tres aciertos seguidos la recuperan', () => {
    const fallo = [...dominio, intento(fin + DIA, false)];
    expect(calcularUnidad('m', fallo).estado).toBe('fragil');
    const vuelve = [...fallo, ...serie(fin + DIA + 60_000, 3)];
    expect(calcularUnidad('m', vuelve).estado).toBe('dominada');
  });
  it('tocaRepaso según la fecha', () => {
    const e = calcularEstado(dominio, ['m']);
    expect(tocaRepaso(e, 'm', fin + 1000)).toBe(false);
    expect(tocaRepaso(e, 'm', fin + DIA + 1000)).toBe(true);
  });
  it('lo que el diagnóstico encontró conocido parte dominado, con repaso al día siguiente', () => {
    const e = calcularEstado([], ['a'], { a: T0 });
    expect(e.get('a')!.estado).toBe('dominada');
    expect(tocaRepaso(e, 'a', T0 + DIA)).toBe(true);
  });
});

describe('parejas confundibles', () => {
  const parejas = [['b', 'd'], ['p', 'qu'], ['m', 'n']];
  it('m y n no van juntas hasta que ambas estén firmes', () => {
    const soloM = calcularEstado([...serie(T0, 5), ...serie(T0 + DIA, 5)], ['m', 'n']);
    expect(puedenIrJuntas(soloM, 'm', 'n', parejas)).toBe(false);
    const ambas = calcularEstado([...serie(T0, 5), ...serie(T0 + DIA, 5), ...serie(T0, 5, true, 'n'), ...serie(T0 + DIA, 5, true, 'n')], ['m', 'n']);
    expect(puedenIrJuntas(ambas, 'm', 'n', parejas)).toBe(true);
    expect(puedenIrJuntas(soloM, 'm', 'l', parejas)).toBe(true);
  });
});
