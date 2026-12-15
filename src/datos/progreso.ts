// Progreso de la niña, guardado en el dispositivo.
import { useEffect, useState } from 'react';
import { leer, guardar } from './almacen';
import type { Sesion } from '../logica/sesion';
import type { Parte } from '../arte/Escena';
import { migrar, type Diagnostico } from '../logica/planificador';

export interface Intento {
  unidad: string; // grafema, sílaba o palabra
  actividad: string;
  primerIntento: boolean;
  ms: number;
  confusion?: string;
  fecha: number;
}

export interface Progreso {
  leccionesHechas: string[];
  pintadas: Parte[];
  intentos: Intento[];
  sesion?: Sesion;
  fiestaMila: boolean;
  misionIndice: number;
  leccionesCompletadas: number;
  diagnostico?: Diagnostico;
  migrado?: boolean;
}

const VACIO: Progreso = { leccionesHechas: [], pintadas: [], intentos: [], fiestaMila: false, misionIndice: 0, leccionesCompletadas: 0 };
let actual: Progreso = VACIO;
let cargado = false;
const oyentes = new Set<(p: Progreso) => void>();

export async function cargarProgreso() {
  try { actual = { ...VACIO, ...(await leer<Progreso>('estado', 'progreso')) }; } catch { actual = VACIO; }
  actual = migrar(actual, Date.now()); // quien venía jugando el mundo 3
  cargado = true;
  oyentes.forEach((f) => f(actual));
  return actual;
}

export const progreso = () => actual;

export async function cambiarProgreso(f: (p: Progreso) => Progreso) {
  actual = f(actual);
  oyentes.forEach((o) => o(actual));
  try { await guardar('estado', 'progreso', actual); } catch { /* sin almacenamiento */ }
}

export function registrarIntento(i: Omit<Intento, 'fecha'>) {
  void cambiarProgreso((p) => ({ ...p, intentos: [...p.intentos, { ...i, fecha: Date.now() }].slice(-5000) }));
}

export const reiniciarProgreso = () => cambiarProgreso(() => VACIO);

export function usarProgreso(): [Progreso, boolean] {
  const [p, setP] = useState(actual);
  const [listo, setListo] = useState(cargado);
  useEffect(() => {
    const f = (x: Progreso) => { setP(x); setListo(true); };
    oyentes.add(f);
    if (cargado) f(actual);
    return () => { oyentes.delete(f); };
  }, []);
  return [p, listo];
}
