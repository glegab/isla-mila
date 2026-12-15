// Grabación con el micrófono. Recorta los silencios del principio y del final
// y ajusta el volumen, sin modificar el archivo original.
import type { Grabacion } from './audio';
import { contexto } from './audio';

let rec: MediaRecorder | null = null;
let trozos: Blob[] = [];
let flujo: MediaStream | null = null;

export async function empezarGrabacion(): Promise<void> {
  flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
  trozos = [];
  rec = new MediaRecorder(flujo);
  rec.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
  rec.start();
}

export function terminarGrabacion(): Promise<Grabacion> {
  return new Promise((ok, mal) => {
    if (!rec) return mal(new Error('No se estaba grabando'));
    const r = rec;
    r.onstop = async () => {
      flujo?.getTracks().forEach((t) => t.stop());
      const blob = new Blob(trozos, { type: r.mimeType || 'audio/webm' });
      rec = null;
      try { ok(await analizar(blob)); } catch (e) { mal(e); }
    };
    r.stop();
  });
}

export function cancelarGrabacion() {
  try { rec?.stop(); } catch { /* nada */ }
  flujo?.getTracks().forEach((t) => t.stop());
  rec = null;
}

/** Busca dónde empieza y termina la voz, y cuánto subir el volumen. */
export async function analizar(blob: Blob): Promise<Grabacion> {
  const b = await contexto().decodeAudioData(await blob.arrayBuffer());
  const datos = b.getChannelData(0);
  const marco = Math.max(1, Math.floor(b.sampleRate * 0.01));
  const rms: number[] = [];
  let pico = 0;
  for (let i = 0; i < datos.length; i += marco) {
    let s = 0;
    const fin = Math.min(datos.length, i + marco);
    for (let j = i; j < fin; j++) { s += datos[j] * datos[j]; pico = Math.max(pico, Math.abs(datos[j])); }
    rms.push(Math.sqrt(s / (fin - i)));
  }
  const max = Math.max(...rms, 1e-6);
  const umbral = Math.max(0.01, max * 0.12);
  let a = rms.findIndex((x) => x > umbral);
  let z = rms.length - 1 - [...rms].reverse().findIndex((x) => x > umbral);
  if (a < 0) { a = 0; z = rms.length - 1; }
  const inicio = Math.max(0, a * 0.01 - 0.04);
  const fin = Math.min(b.duration, (z + 1) * 0.01 + 0.08);
  return { blob, inicio, fin, ganancia: Math.min(6, 0.85 / Math.max(pico, 1e-3)), fecha: Date.now() };
}
