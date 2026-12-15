// Trazos de las letras para "Camino de la letra" (imprenta escolar).
// Coordenadas en una caja de 0 a 100. Cada trazo tiene dirección: empieza en el primer punto.

export type Punto = [number, number];
type Seg = { linea: Punto[] } | { curva: [Punto, Punto, Punto, Punto] };

function muestrear(segs: Seg[]): Punto[] {
  const out: Punto[] = [];
  for (const s of segs) {
    if ('linea' in s) {
      for (let i = 0; i < s.linea.length - 1; i++) {
        const [a, b] = [s.linea[i], s.linea[i + 1]];
        const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
        for (let k = out.length && i === 0 ? 1 : 0; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
      }
    } else {
      const [p0, p1, p2, p3] = s.curva;
      for (let k = out.length ? 1 : 0; k <= 30; k++) {
        const t = k / 30, u = 1 - t;
        out.push([
          u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
          u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
        ]);
      }
    }
  }
  // quita puntos repetidos
  return out.filter((p, i) => i === 0 || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 0.01);
}

const joroba = (x0: number, x1: number, arriba: number, base: number, inicio: number): Seg[] => [
  { curva: [[x0, inicio], [x0, arriba - 2], [x1, arriba - 2], [x1, inicio]] },
  { linea: [[x1, inicio], [x1, base]] },
];

export const TRAZOS: Record<string, Punto[][]> = {
  l: [muestrear([{ linea: [[50, 10], [50, 88]] }])],
  m: [
    muestrear([{ linea: [[22, 40], [22, 88]] }]),
    muestrear(joroba(22, 50, 38, 88, 56)),
    muestrear(joroba(50, 78, 38, 88, 56)),
  ],
  L: [muestrear([{ linea: [[30, 10], [30, 88]] }]), muestrear([{ linea: [[30, 88], [74, 88]] }])],
  a: [
    muestrear([{ curva: [[66, 48], [58, 34], [28, 38], [28, 64]] }, { curva: [[28, 64], [28, 92], [60, 92], [66, 74]] }]),
    muestrear([{ linea: [[66, 40], [66, 88]] }]),
  ],
  e: [muestrear([{ linea: [[26, 64], [72, 64]] }, { curva: [[72, 64], [72, 38], [28, 36], [26, 62]] }, { curva: [[26, 62], [24, 92], [62, 94], [72, 80]] }])],
  i: [muestrear([{ linea: [[50, 40], [50, 88]] }]), muestrear([{ linea: [[50, 18], [50, 26]] }])],
  o: [muestrear([{ curva: [[50, 38], [20, 38], [20, 88], [50, 88]] }, { curva: [[50, 88], [80, 88], [80, 38], [52, 38]] }])],
  u: [
    muestrear([{ linea: [[28, 40], [28, 66]] }, { curva: [[28, 66], [28, 94], [72, 94], [72, 66]] }, { linea: [[72, 66], [72, 40]] }]),
    muestrear([{ linea: [[72, 40], [72, 88]] }]),
  ],
  A: [muestrear([{ linea: [[50, 12], [20, 88]] }]), muestrear([{ linea: [[50, 12], [80, 88]] }]), muestrear([{ linea: [[32, 60], [68, 60]] }])],
  E: [
    muestrear([{ linea: [[28, 12], [28, 88]] }]), muestrear([{ linea: [[28, 12], [72, 12]] }]),
    muestrear([{ linea: [[28, 50], [64, 50]] }]), muestrear([{ linea: [[28, 88], [72, 88]] }]),
  ],
  I: [muestrear([{ linea: [[50, 12], [50, 88]] }]), muestrear([{ linea: [[34, 12], [66, 12]] }]), muestrear([{ linea: [[34, 88], [66, 88]] }])],
  O: [muestrear([{ curva: [[50, 12], [12, 12], [12, 88], [50, 88]] }, { curva: [[50, 88], [88, 88], [88, 12], [52, 12]] }])],
  U: [muestrear([{ linea: [[24, 12], [24, 60]] }, { curva: [[24, 60], [24, 96], [76, 96], [76, 60]] }, { linea: [[76, 60], [76, 12]] }])],
  M: [
    muestrear([{ linea: [[18, 12], [18, 88]] }]),
    muestrear([{ linea: [[18, 12], [50, 62], [82, 12]] }]),
    muestrear([{ linea: [[82, 12], [82, 88]] }]),
  ],
};

/** Largo acumulado de cada punto del trazo. */
export function largos(t: Punto[]): number[] {
  const r = [0];
  for (let i = 1; i < t.length; i++) r.push(r[i - 1] + Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]));
  return r;
}

export const aPath = (t: Punto[]) => t.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

/**
 * Avance del dedo sobre un trazo. 'avance' es cuánto se ha recorrido (en unidades de la caja).
 * Solo se puede avanzar hacia adelante, cerca del punto actual: así se respeta la dirección
 * y no se puede "saltar" al final. Devuelve el nuevo avance y si el dedo va por el camino.
 */
export function avanzar(t: Punto[], L: number[], avance: number, dedo: Punto, tolerancia = 14): { avance: number; enCamino: boolean } {
  let mejor = -1;
  let mejorD = Infinity;
  for (let i = 0; i < t.length; i++) {
    if (L[i] < avance - 6 || L[i] > avance + 18) continue;
    const d = Math.hypot(t[i][0] - dedo[0], t[i][1] - dedo[1]);
    if (d < mejorD) { mejorD = d; mejor = i; }
  }
  if (mejor < 0 || mejorD > tolerancia) return { avance, enCamino: false };
  return { avance: Math.max(avance, L[mejor]), enCamino: true };
}

/** ¿El dedo apoyó cerca del punto donde va el trazo? */
export function cercaDe(t: Punto[], L: number[], avance: number, dedo: Punto, tolerancia = 16) {
  let i = L.findIndex((x) => x >= avance);
  if (i < 0) i = t.length - 1;
  return Math.hypot(t[i][0] - dedo[0], t[i][1] - dedo[1]) <= tolerancia;
}

export const completo = (L: number[], avance: number) => avance >= L[L.length - 1] * 0.93;
