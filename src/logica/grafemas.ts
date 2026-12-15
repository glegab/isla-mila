// Análisis de palabras en español de Chile: convierte una palabra en las
// "unidades" que la niña necesita conocer para leerla (letras, dígrafos,
// valores de c/g/r/y según contexto y grupos consonánticos).

export type Unidad = string;

const VOCALES = new Set(['a', 'e', 'i', 'o', 'u']);
const SIN_TILDE: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
const GRUPOS = new Set(['pl', 'bl', 'fl', 'cl', 'gl', 'pr', 'br', 'fr', 'cr', 'gr', 'tr', 'dr']);

export interface Grafema {
  texto: string; // como se escribe (en minúscula, con tilde si la tiene)
  unidad: Unidad; // qué se necesita saber para leerlo
  grupo?: Unidad; // si inicia un grupo consonántico (pl, tr...)
}

const esVocal = (c: string | undefined) => !!c && VOCALES.has(SIN_TILDE[c] ?? c);

/** Separa una palabra en grafemas con su unidad de enseñanza. */
export function analizar(palabra: string): Grafema[] {
  const orig = palabra.toLowerCase();
  const s = [...orig].map((c) => SIN_TILDE[c] ?? c).join('');
  const r: Grafema[] = [];
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    const sig = s[i + 1];
    const tras = s[i + 2];
    const ant = s[i - 1];
    const dos = c + (sig ?? '');
    const pon = (largo: number, unidad: Unidad) => {
      const g: Grafema = { texto: orig.slice(i, i + largo), unidad };
      // grupo consonántico: consonante + l/r + vocal (no aplica a ll ni rr)
      if (largo === 1 && sig && GRUPOS.has(c + sig) && esVocal(tras)) g.grupo = 'grupo-' + c + sig;
      r.push(g);
      i += largo;
    };
    if (esVocal(c)) pon(1, c);
    else if (dos === 'ch') pon(2, 'ch');
    else if (dos === 'll') pon(2, 'll');
    else if (dos === 'rr') pon(2, 'rr');
    else if (dos === 'qu' && (tras === 'e' || tras === 'i')) pon(2, 'qu');
    else if (dos === 'gu' && (tras === 'e' || tras === 'i')) pon(2, 'gue-gui');
    else if (dos === 'gü') pon(2, 'güe-güi');
    else if (c === 'q') pon(1, 'q-suelta');
    else if (c === 'c') pon(1, sig === 'e' || sig === 'i' ? 'c-suave' : 'c-dura');
    else if (c === 'g') pon(1, sig === 'e' || sig === 'i' ? 'g-suave' : 'g-dura');
    else if (c === 'r') pon(1, i === 0 || ant === 'n' || ant === 'l' || ant === 's' ? 'r-fuerte' : 'r-suave');
    else if (c === 'y') pon(1, (s.length === 1 || (i === s.length - 1 && esVocal(ant)) || (sig && !esVocal(sig))) ? 'y-vocal' : 'y-consonante');
    else if (/[a-zñü]/.test(c)) pon(1, c);
    else i++; // signos de puntuación, espacios
  }
  return r;
}

/** Todas las unidades que requiere un texto (palabra o frase). */
export function unidadesDe(texto: string): Set<Unidad> {
  const u = new Set<Unidad>();
  for (const palabra of texto.split(/\s+/)) {
    for (const g of analizar(palabra)) {
      u.add(g.unidad);
      if (g.grupo) u.add(g.grupo);
    }
  }
  return u;
}

/** Cuenta sílabas de forma aproximada (suficiente para ordenar dificultad). */
export function contarSilabas(palabra: string): number {
  const p = palabra.toLowerCase().replace(/qu(?=[eiéí])/g, 'q').replace(/gu(?=[eiéí])/g, 'g');
  let n = 0;
  let previa = '';
  for (const c of p) {
    if ('aeiouáéíóúü'.includes(c)) {
      const debil = (x: string) => 'iuü'.includes(x);
      const diptongo = previa && (debil(c) || debil(previa));
      if (!diptongo) n++;
      previa = c;
    } else if (c === 'h' && previa) {
      // la h no separa (búho cuenta como 2 por la tilde, ahumado...)
      continue;
    } else previa = '';
  }
  return Math.max(n, 1);
}

/**
 * Nivel de dificultad dentro de un mundo:
 * 1 = sílabas abiertas y cortas (mapa), 2 = termina en sílaba cerrada (sol, pan),
 * 3 = larga o con sílaba cerrada en medio (elefante, pulpo).
 */
export function nivel(palabra: string): 1 | 2 | 3 {
  const g = analizar(palabra);
  const consonante = (x: Grafema) => !VOCALES.has(x.unidad) && x.unidad !== 'h' && x.unidad !== 'y-vocal';
  let cerradaMedio = false;
  for (let i = 0; i < g.length - 1; i++) {
    if (consonante(g[i]) && consonante(g[i + 1]) && !g[i].grupo) cerradaMedio = true;
  }
  const silabas = contarSilabas(palabra);
  if (cerradaMedio || silabas >= 4) return 3;
  const ultimo = g[g.length - 1];
  if (ultimo && consonante(ultimo)) return 2;
  return 1;
}
