// Lista de todo lo que se puede grabar en el Estudio de voz.
import sonidos from '../contenido/sonidos.json';
import instrucciones from '../contenido/instrucciones.json';
import { BANCO, MUNDOS } from './progresion';
import { LECCIONES, LIBROS, PRACTICA_OIDO, ULTIMO_MUNDO, unir, type Actividad } from './lecciones';
import { analizar } from './grafemas';

export type TipoGrabacion = 'sonido' | 'silaba' | 'palabra' | 'frase' | 'instruccion';

export interface ItemGrabacion {
  id: string;
  tipo: TipoGrabacion;
  texto: string; // lo que se dice (o se muestra para guiar)
  guia: string; // cómo decirlo
  imprescindible: boolean; // sin grabación no se usa la actividad
}

const GUIA_SONIDOS = sonidos as unknown as Record<string, { escribe: string; continuo: boolean; como: string }>;
const INSTRUCCIONES = instrucciones as unknown as Record<string, string>;

export const idSonido = (u: string) => `sonido:${u}`;
export const idSilaba = (s: string) => `silaba:${s.toLowerCase()}`;
export const idPalabra = (p: string) => `palabra:${p.toLowerCase()}`;
export const idFrase = (f: string) => `frase:${f}`;
export const idInstruccion = (k: string) => `inst:${k}`;
export const textoInstruccion = (k: string) => INSTRUCCIONES[k] ?? k;
export const guiaSonido = (u: string) => GUIA_SONIDOS[u];

/** Id para leer un texto en voz alta: palabra o frase. */
export const idTexto = (t: string) => (/\s/.test(t.trim()) ? idFrase(t) : idPalabra(t));

export function construirCatalogo(): ItemGrabacion[] {
  const sonidosUsados = new Set<string>();
  const silabas = new Set<string>();
  const palabras = new Set<string>(BANCO['3'].palabras.map((p) => p.toLowerCase()));
  const frases = new Set<string>();
  const silabasOpcionales = new Set<string>(); // para practicar más (Saltos y lecciones de práctica)

  for (const l of LECCIONES) {
    for (const a of l.actividades) {
      if (a.tipo === 'pesca') { sonidosUsados.add(a.sonido); a.opciones.forEach((o) => sonidosUsados.add(o)); }
      if (a.tipo === 'presenta') { sonidosUsados.add(a.letra); palabras.add(a.ejemplo.toLowerCase()); }
      if (a.tipo === 'puente') {
        if (a.partes.every((p) => p.length === 1)) { a.partes.forEach((p) => sonidosUsados.add(p)); silabas.add(unir(a.partes)); }
        else { a.partes.forEach((p) => silabas.add(p)); }
        if (a.palabra) palabras.add(a.palabra);
      }
      if (a.tipo === 'lee') {
        for (const t of [a.texto]) {
          if (/\s/.test(t)) frases.add(t); else palabras.add(t.toLowerCase());
          // la pista lee sonido por sonido: hacen falta todos sus sonidos
          for (const g of analizar(t)) sonidosUsados.add(g.unidad);
        }
      }
      if (a.tipo === 'libro') LIBROS[a.libro].paginas.forEach((p) => frases.add(p.texto));
      if (a.tipo === 'quien') { palabras.add(a.modelo); a.opciones.forEach((o) => palabras.add(o)); if (a.sonido) sonidosUsados.add(a.sonido); }
      if (a.tipo === 'saltos') { palabras.add(a.palabra); a.silabas.forEach((x) => silabasOpcionales.add(x)); }
      if (a.tipo === 'arma') { palabras.add(a.palabra); requisitos(a).forEach((r) => sonidosUsados.add(r.slice(7))); }
    }
  }
  for (const q of [...PRACTICA_OIDO.inicio, ...PRACTICA_OIDO.rima]) { palabras.add(q.modelo); q.opciones.forEach((o) => palabras.add(o)); }
  for (const q of PRACTICA_OIDO.silabas) { palabras.add(q.palabra); q.silabas.forEach((x) => silabasOpcionales.add(x)); }
  // sílabas consonante + vocal de las letras ya enseñadas
  const consonantes = MUNDOS.filter((m) => m.id <= ULTIMO_MUNDO).flatMap((m) => m.ensena).filter((u) => u.length === 1 && !'aeiou'.includes(u));
  for (const c of consonantes) for (const v of 'aeiou') silabasOpcionales.add(c + v);

  const items: ItemGrabacion[] = [];
  for (const u of [...sonidosUsados].sort()) {
    const g = GUIA_SONIDOS[u];
    items.push({ id: idSonido(u), tipo: 'sonido', texto: g?.escribe ?? u, guia: g?.como ?? '', imprescindible: true });
  }
  for (const s of [...silabas].sort()) {
    items.push({ id: idSilaba(s), tipo: 'silaba', texto: s, guia: `Dilo como una sola sílaba, natural y clara: «${s}».`, imprescindible: true });
  }
  for (const s of [...silabasOpcionales].sort()) {
    if (silabas.has(s)) continue;
    items.push({ id: idSilaba(s), tipo: 'silaba', texto: s, guia: `Opcional. Dilo como un pedacito de palabra: «${s}».`, imprescindible: false });
  }
  for (const p of [...palabras].sort((a, b) => a.localeCompare(b, 'es'))) {
    items.push({ id: idPalabra(p), tipo: 'palabra', texto: p, guia: 'Dila natural, con alegría.', imprescindible: false });
  }
  for (const f of frases) items.push({ id: idFrase(f), tipo: 'frase', texto: f, guia: 'Léela como en un cuento, sin apuro.', imprescindible: false });
  for (const [k, t] of Object.entries(INSTRUCCIONES)) {
    if (k.startsWith('_')) continue;
    items.push({ id: idInstruccion(k), tipo: 'instruccion', texto: t, guia: 'Con voz cálida, como si le hablaras a ella.', imprescindible: false });
  }
  return items;
}

export const CATALOGO = construirCatalogo();
export const ITEM = new Map(CATALOGO.map((i) => [i.id, i]));


/** Grabaciones sin las cuales una actividad no se puede usar (sonidos y sílabas). */
export function requisitos(a: Actividad): string[] {
  switch (a.tipo) {
    case 'pesca': return [idSonido(a.sonido)];
    case 'presenta': return [idSonido(a.letra)];
    case 'puente':
      return a.partes.every((p) => p.length === 1)
        ? [...a.partes.map(idSonido), idSilaba(unir(a.partes))]
        : a.partes.map(idSilaba);
    case 'arma': return [...new Set([...analizar(a.palabra).map((g) => g.unidad), ...(a.extra ? [a.extra] : [])])].map(idSonido);
    case 'quien': return [];
    case 'saltos': return [];
    default: return [];
  }
}
