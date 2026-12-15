// Lecciones de práctica generadas para cualquier mundo. Siguen las reglas de la
// especialista: ~70 % de lo conocido y ~30 % de lo nuevo o frágil, primero el
// repaso que vence hoy, luego lo nuevo, luego práctica y al final lectura.
// Solo usan palabras decodificables con dibujo y grabaciones que existen.
import parametros from '../contenido/parametros.json';
import { MUNDOS, BANCO, mundoMinimo } from './progresion';
import { analizar } from './grafemas';
import { contenidoDe, PRACTICA_OIDO, type Actividad, type Leccion } from './lecciones';
import { idSilaba, idSonido, requisitos } from './catalogo';
import { tieneDibujo } from '../arte/Dibujos';
import { debil, dominada, puedenIrJuntas, tocaRepaso, type Estado } from './adaptacion';

export interface Contexto {
  estado: Estado;
  ahora: number;
  grabada: (id: string) => boolean;
}

/** Azar repetible: la misma lección con el mismo número sale igual. */
export function azarCon(semilla: number) {
  let a = (semilla * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mezclarCon = <T,>(xs: T[], azar: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const PAREJAS = parametros.parejasConfundibles;
const MEZCLA = parametros.mezclaConocido;
const VOCALES = ['a', 'e', 'i', 'o', 'u'];
/** Dibujos que se parecen (en el de mamá también aparece Mila): no van juntos como opciones. */
const PARECIDOS = [['mila', 'mamá']];
const parecidos = (a: string, b: string) => PARECIDOS.some((g) => g.includes(a.toLowerCase()) && g.includes(b.toLowerCase()));

/** Unidades enseñadas hasta un mundo (incluido). */
export const ensenadasHasta = (m: number) => MUNDOS.filter((x) => x.id <= m).flatMap((x) => x.ensena);

/** Palabras del banco leíbles en el mundo m, con dibujo. */
export function palabrasLeibles(m: number): string[] {
  const todas = new Set<string>();
  for (const [k, c] of Object.entries(BANCO)) if (Number(k) <= m) c.palabras.forEach((p) => todas.add(p));
  return [...todas].filter((p) => mundoMinimo(p).mundo <= m && tieneDibujo(p));
}

/** Elige qué unidades se practican: repaso que vence, débiles (~30 %) y conocidas (~70 %). */
export function elegirObjetivos(unidades: string[], ctx: Contexto, cuantos: number, azar: () => number) {
  const { estado, ahora } = ctx;
  const repaso = mezclarCon(unidades.filter((u) => tocaRepaso(estado, u, ahora)), azar);
  const debiles = mezclarCon(unidades.filter((u) => debil(estado, u)), azar);
  const conocidas = mezclarCon(unidades.filter((u) => dominada(estado, u) && !tocaRepaso(estado, u, ahora)), azar);
  const r = repaso.slice(0, Math.min(2, cuantos));
  const nDebiles = Math.max(debiles.length ? 1 : 0, Math.round((cuantos - r.length) * (1 - MEZCLA)));
  const nuevos: string[] = [];
  const practica: string[] = [];
  for (let i = 0; nuevos.length < nDebiles && debiles.length; i++) nuevos.push(debiles[i % debiles.length]);
  for (let i = 0; r.length + nuevos.length + practica.length < cuantos && (conocidas.length || debiles.length); i++) {
    // si no hay conocidas suficientes, se completa con las débiles
    practica.push(conocidas.length ? conocidas[i % conocidas.length] : debiles[(nDebiles + i) % debiles.length]);
  }
  return { repaso: r, nuevos, practica };
}

/** Opciones para pescar una letra: respeta las parejas confundibles. */
export function opcionesPesca(objetivo: string, candidatas: string[], ctx: Contexto, azar: () => number): string[] {
  const n = debil(ctx.estado, objetivo) ? 1 : 2; // menos distractores si es nueva o frágil
  const otras = mezclarCon(candidatas.filter((c) => c !== objetivo && puedenIrJuntas(ctx.estado, objetivo, c, PAREJAS)), azar);
  return mezclarCon([objetivo, ...otras.slice(0, n)], azar);
}

function leccionOido(n: number, ctx: Contexto, azar: () => number): Actividad[] {
  const { estado } = ctx;
  // más de lo que está débil
  const peso = (u: string) => (debil(estado, u) ? 2 : 1);
  const tot = peso('oido:inicio') + peso('oido:rima') + peso('oido:silabas');
  const cuantos = 9;
  const nRima = Math.round((cuantos * peso('oido:rima')) / tot);
  const nSaltos = Math.round((cuantos * peso('oido:silabas')) / tot);
  const nInicio = cuantos - nRima - nSaltos;
  const inicio = mezclarCon(PRACTICA_OIDO.inicio, azar).slice(0, nInicio).map((q) => ({ tipo: 'quien', modo: 'inicio', ...q }) as Actividad);
  const rima = mezclarCon(PRACTICA_OIDO.rima, azar).slice(0, nRima).map((q) => ({ tipo: 'quien', modo: 'rima', ...q }) as Actividad);
  const saltos = mezclarCon(PRACTICA_OIDO.silabas, azar).slice(0, nSaltos).map((q) => ({ tipo: 'saltos', ...q }) as Actividad);
  // intercalados para que no se repita el mismo juego muchas veces seguidas
  const r: Actividad[] = [];
  const colas = [inicio, saltos, rima];
  while (colas.some((c) => c.length)) for (const c of colas) { const x = c.shift(); if (x) r.push(x); }
  void n;
  return r;
}

/** Genera la lección de práctica número n del mundo m. */
export function generarLeccion(m: number, n: number, ctx: Contexto): Leccion {
  const azar = azarCon(m * 1000 + n);
  const id = `p-${m}-${n}`;
  if (m <= 1) return { id, nueva: 'práctica de oído', actividades: leccionOido(n, ctx, azar) };

  const usable = (a: Actividad) => requisitos(a).every(ctx.grabada);
  const ensenadas = ensenadasHasta(m).filter((u) => ctx.grabada(idSonido(u)));
  const delMundo = contenidoDe(m).unidades.filter((u) => ensenadas.includes(u));
  // se practican las del mundo actual y se repasan las anteriores que vencen
  const anteriores = ensenadas.filter((u) => !delMundo.includes(u));
  const repasoAnt = anteriores.filter((u) => tocaRepaso(ctx.estado, u, ctx.ahora) || ctx.estado.get(u)?.estado === 'fragil');
  const objetivos = elegirObjetivos([...delMundo, ...repasoAnt], ctx, m === 2 ? 6 : 4, azar);

  const pesca = (u: string): Actividad => ({ tipo: 'pesca', sonido: u, opciones: opcionesPesca(u, ensenadas, ctx, azar) });
  const repaso = objetivos.repaso.map(pesca);
  const nuevo: Actividad[] = objetivos.nuevos.map(pesca);
  const practica: Actividad[] = objetivos.practica.map(pesca);
  const lectura: Actividad[] = [];

  // una letra débil se vuelve a trazar
  const paraTrazar = objetivos.nuevos[0] ?? delMundo[0];
  if (paraTrazar) nuevo.splice(1, 0, { tipo: 'camino', letra: azar() < 0.3 ? paraTrazar.toUpperCase() : paraTrazar });

  if (m === 2) {
    // ¿Quién suena así? con vocales al inicio (se escucha, no se lee)
    const quien = contenidoDe(2).lecciones.flatMap((l) => l.actividades).filter((a) => a.tipo === 'quien');
    practica.push(...mezclarCon(quien, azar).slice(0, 2));
  } else {
    const consonantes = delMundo.filter((u) => !VOCALES.includes(u));
    // puente: consonante + vocal, solo con la sílaba grabada
    const silabas = mezclarCon(consonantes.flatMap((c) => VOCALES.map((v) => [c, v])), azar)
      .filter(([c, v]) => ctx.grabada(idSilaba(c + v)) && ctx.grabada(idSonido(c)) && ctx.grabada(idSonido(v)));
    silabas.slice(0, 2).forEach(([c, v]) => practica.push({ tipo: 'puente', partes: [c, v], modo: debil(ctx.estado, c) ? 'juntas' : 'sola' }));
    // lectura con palabras decodificables y con dibujo
    const leibles = mezclarCon(palabrasLeibles(m), azar);
    const cortas = leibles.filter((p) => analizar(p).length <= 4);
    const arma = cortas.slice(0, 1).map((p): Actividad => {
      const extra = mezclarCon(ensenadas.filter((u) => !analizar(p).some((g) => g.unidad === u)), azar)[0];
      return { tipo: 'arma', palabra: p, extra };
    }).filter(usable);
    practica.push(...arma);
    for (const p of leibles.filter((x) => !arma.some((a) => a.tipo === 'arma' && a.palabra === x)).slice(0, 3)) {
      const otras: string[] = [];
      for (const x of mezclarCon(leibles, azar)) {
        if (otras.length < 2 && x !== p && ![p, ...otras].some((y) => parecidos(x, y))) otras.push(x);
      }
      lectura.push({ tipo: 'lee', texto: p, opciones: mezclarCon([p, ...otras], azar) });
    }
  }

  let actividades = [...repaso, ...nuevo, ...practica, ...lectura].filter(usable);
  // entre 8 y 10 interacciones
  const relleno = mezclarCon(delMundo.length ? delMundo : ensenadas, azar);
  for (let i = 0; actividades.length < 8 && relleno.length && i < 20; i++) {
    const u = relleno[i % relleno.length];
    actividades.splice(Math.min(actividades.length, repaso.length + nuevo.length + i), 0,
      i % 2 ? { tipo: 'camino', letra: u } : pesca(u));
  }
  if (actividades.length > 10) {
    // se recorta la práctica, nunca el repaso ni la lectura
    const sobra = actividades.length - 10;
    const iniPractica = repaso.length + nuevo.length;
    actividades = [...actividades.slice(0, iniPractica), ...actividades.slice(iniPractica + sobra)];
  }
  return { id, nueva: 'práctica', actividades };
}
