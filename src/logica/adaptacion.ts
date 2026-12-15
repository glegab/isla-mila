// Motor de adaptación: decide qué está dominado, qué está en práctica, qué se
// volvió frágil y cuándo toca repasar. Todo se calcula desde el registro de
// intentos, así un respaldo importado reconstruye exactamente el mismo estado.
import parametros from '../contenido/parametros.json';

export interface IntentoBasico { unidad: string; actividad: string; primerIntento: boolean; ms: number; confusion?: string; fecha: number }
export type EstadoUnidad = 'nueva' | 'practica' | 'fragil' | 'dominada';

export interface FichaUnidad {
  unidad: string;
  estado: EstadoUnidad;
  intentos: number;
  aciertos10: number; // aciertos a la primera entre los últimos 10
  de10: number; // cuántos intentos hay en esa ventana (máx. 10)
  dias: number; // días distintos con aciertos en la ventana
  etapaRepaso: number; // 0..n: índice en repasoDias
  proximoRepaso?: number; // fecha en ms
  confusiones: Record<string, number>;
  msPromedio: number;
}

export interface Parametros {
  aciertosNecesarios: number; deIntentos: number; diasDistintos: number; repasoDias: number[];
}
export const PARAMS: Parametros = { ...parametros.dominio, repasoDias: parametros.repasoDias };

const DIA = 86_400_000;
/** Día local (para contar "días distintos"). */
export const dia = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };

/** Actividades que cuentan como evidencia de dominio de una unidad. */
export const CUENTA_PARA_DOMINIO = new Set(['pesca', 'arma', 'quien', 'saltos', 'rima', 'diagnostico']);

export function calcularUnidad(unidad: string, intentos: IntentoBasico[], conocidaDesde?: number, P = PARAMS): FichaUnidad {
  const xs = intentos.filter((i) => i.unidad === unidad && CUENTA_PARA_DOMINIO.has(i.actividad)).sort((a, b) => a.fecha - b.fecha);
  const f: FichaUnidad = { unidad, estado: 'nueva', intentos: xs.length, aciertos10: 0, de10: 0, dias: 0, etapaRepaso: 0, confusiones: {}, msPromedio: 0 };
  let ventana: IntentoBasico[] = [];
  let racha = 0; // aciertos seguidos (para salir de "frágil")
  if (conocidaDesde !== undefined) { f.estado = 'dominada'; f.proximoRepaso = conocidaDesde + P.repasoDias[0] * DIA; }

  const cumple = () => {
    const bien = ventana.filter((i) => i.primerIntento);
    return ventana.length >= P.deIntentos && bien.length >= P.aciertosNecesarios && new Set(bien.map((i) => dia(i.fecha))).size >= P.diasDistintos;
  };

  for (const i of xs) {
    if (i.confusion) f.confusiones[i.confusion] = (f.confusiones[i.confusion] ?? 0) + 1;
    ventana = [...ventana, i].slice(-P.deIntentos);
    racha = i.primerIntento ? racha + 1 : 0;

    if (f.estado === 'dominada') {
      // ¿es un repaso? (el primer intento desde que vence el plazo)
      if (f.proximoRepaso !== undefined && i.fecha >= f.proximoRepaso) {
        if (i.primerIntento) {
          f.etapaRepaso = Math.min(f.etapaRepaso + 1, P.repasoDias.length - 1);
          f.proximoRepaso = i.fecha + P.repasoDias[f.etapaRepaso] * DIA;
        } else {
          f.estado = 'fragil';
          f.etapaRepaso = 0;
          f.proximoRepaso = undefined;
        }
      } else if (!i.primerIntento && ventana.filter((x) => !x.primerIntento).length > P.deIntentos - P.aciertosNecesarios) {
        f.estado = 'fragil'; // varios errores seguidos aun sin repaso pendiente
        f.proximoRepaso = undefined;
      }
    } else if (f.estado === 'fragil') {
      if (racha >= 3) { f.estado = 'dominada'; f.etapaRepaso = 0; f.proximoRepaso = i.fecha + P.repasoDias[0] * DIA; }
    } else {
      f.estado = 'practica';
      if (cumple()) { f.estado = 'dominada'; f.etapaRepaso = 0; f.proximoRepaso = i.fecha + P.repasoDias[0] * DIA; }
    }
  }
  f.de10 = ventana.length;
  f.aciertos10 = ventana.filter((i) => i.primerIntento).length;
  f.dias = new Set(ventana.filter((i) => i.primerIntento).map((i) => dia(i.fecha))).size;
  f.msPromedio = xs.length ? xs.reduce((s, i) => s + i.ms, 0) / xs.length : 0;
  return f;
}

export type Estado = Map<string, FichaUnidad>;

/** Estado de todas las unidades indicadas (y de cualquiera que tenga intentos). */
export function calcularEstado(intentos: IntentoBasico[], unidades: string[], conocidas: Record<string, number> = {}, P = PARAMS): Estado {
  const todas = new Set([...unidades, ...intentos.filter((i) => CUENTA_PARA_DOMINIO.has(i.actividad)).map((i) => i.unidad), ...Object.keys(conocidas)]);
  const m: Estado = new Map();
  for (const u of todas) m.set(u, calcularUnidad(u, intentos, conocidas[u], P));
  return m;
}

export const dominada = (e: Estado, u: string) => e.get(u)?.estado === 'dominada';
export const firme = dominada;
/** ¿Le toca repaso hoy? */
export const tocaRepaso = (e: Estado, u: string, ahora: number) => {
  const f = e.get(u);
  return !!f && f.estado === 'dominada' && f.proximoRepaso !== undefined && ahora >= f.proximoRepaso;
};
/** Débiles: nuevas, en práctica o frágiles. */
export const debil = (e: Estado, u: string) => (e.get(u)?.estado ?? 'nueva') !== 'dominada';

/** Parejas confundibles (b/d, p/q, m/n): no se presentan juntas hasta que cada una esté firme. */
export function puedenIrJuntas(e: Estado, a: string, b: string, parejas: string[][]): boolean {
  const esPareja = parejas.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return !esPareja || (firme(e, a) && firme(e, b));
}
