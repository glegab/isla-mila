// Motor de audio: reproduce grabaciones del papá y, solo cuando está permitido,
// la voz sintética de respaldo. Los sonidos y sílabas NUNCA usan voz sintética.
import { borrar, claves, guardar, leer } from '../datos/almacen';
import { ITEM, textoInstruccion } from '../logica/catalogo';
import { decir, detenerVoz } from './voz';

export interface Grabacion { blob: Blob; inicio: number; fin: number; ganancia: number; fecha: number }

let ctx: AudioContext | null = null;
const buffers = new Map<string, AudioBuffer>();
const grabadas = new Set<string>();
const oyentes = new Set<() => void>();
let fuente: AudioBufferSourceNode | null = null;
let turno = 0; // cada nueva secuencia cancela la anterior

export function contexto(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export async function cargarGrabadas() {
  try {
    const k = await claves('grabaciones');
    grabadas.clear();
    k.forEach((x) => grabadas.add(x));
  } catch { /* sin IndexedDB: todo queda como no grabado */ }
  oyentes.forEach((f) => f());
}
export const estaGrabada = (id: string) => grabadas.has(id);
export const totalGrabadas = () => grabadas.size;
export function alCambiarGrabaciones(f: () => void) { oyentes.add(f); return () => { oyentes.delete(f); }; }

export async function guardarGrabacion(id: string, g: Grabacion) {
  await guardar('grabaciones', id, g);
  buffers.delete(id);
  grabadas.add(id);
  oyentes.forEach((f) => f());
}
export async function borrarGrabacion(id: string) {
  await borrar('grabaciones', id);
  buffers.delete(id);
  grabadas.delete(id);
  oyentes.forEach((f) => f());
}
export const leerGrabacion = (id: string) => leer<Grabacion>('grabaciones', id);

async function buffer(id: string): Promise<{ b: AudioBuffer; g: Grabacion } | null> {
  const g = await leerGrabacion(id);
  if (!g) return null;
  let b = buffers.get(id);
  if (!b) {
    b = await contexto().decodeAudioData(await g.blob.arrayBuffer());
    buffers.set(id, b);
  }
  return { b, g };
}

function tocar(b: AudioBuffer, g: Grabacion, miTurno: number): Promise<void> {
  return new Promise((listo) => {
    if (miTurno !== turno) return listo();
    const c = contexto();
    const s = c.createBufferSource();
    const v = c.createGain();
    v.gain.value = g.ganancia;
    s.buffer = b;
    s.connect(v).connect(c.destination);
    const ini = Math.max(0, Math.min(g.inicio, b.duration));
    const dur = Math.max(0.05, Math.min(g.fin, b.duration) - ini);
    // resguardo: si el aviso de término no llega, se sigue igual
    const reloj = setTimeout(listo, dur * 1000 + 400);
    s.onended = () => { clearTimeout(reloj); listo(); };
    fuente = s;
    s.start(0, ini, dur);
  });
}

/** ¿Se puede usar la voz sintética para este id? (solo palabras, frases e instrucciones) */
function permiteRespaldo(id: string) {
  return id.startsWith('palabra:') || id.startsWith('frase:') || id.startsWith('inst:');
}
function textoDe(id: string) {
  if (id.startsWith('inst:')) return textoInstruccion(id.slice(5));
  return ITEM.get(id)?.texto ?? id.replace(/^[a-z]+:/, '');
}

export type Paso = string | { pausa: number };
let ultima: Paso[] = [];

async function uno(id: string, miTurno: number): Promise<boolean> {
  if (miTurno !== turno) return false;
  if (grabadas.has(id)) {
    try {
      const r = await buffer(id);
      if (r) { await tocar(r.b, r.g, miTurno); return true; }
    } catch { /* si falla la grabación, se intenta el respaldo */ }
  }
  if (permiteRespaldo(id)) { await decir(textoDe(id)); return miTurno === turno; }
  return false;
}

/** Reproduce una secuencia (grabaciones, respaldo y pausas). Cancela lo que sonaba. */
export async function sonar(pasos: Paso[], recordar = true, alPaso?: (i: number) => void): Promise<void> {
  detener();
  const miTurno = ++turno;
  if (recordar) ultima = pasos;
  for (const [i, p] of pasos.entries()) {
    if (miTurno !== turno) return;
    alPaso?.(i);
    if (typeof p === 'string') await uno(p, miTurno);
    else await new Promise((r) => setTimeout(r, p.pausa));
  }
  if (miTurno === turno) alPaso?.(-1);
}

/** El botón de la oreja: repite lo último que se dijo. */
export const repetirUltimo = () => sonar(ultima, false);

export function detener() {
  turno++;
  try { fuente?.stop(); } catch { /* ya terminó */ }
  fuente = null;
  detenerVoz();
}

/** ¿Están todas las grabaciones imprescindibles para estos ids? */
export const faltan = (ids: string[]) => ids.filter((i) => !grabadas.has(i));
