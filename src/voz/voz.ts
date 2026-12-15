// Voz sintética del dispositivo, SOLO como respaldo para palabras, frases e
// instrucciones. Nunca se usa para sonidos aislados (/mmm/): esos se graban.

const PREFERENCIA = ['es-CL', 'es-US', 'es-MX', 'es-419', 'es'];

let voces: SpeechSynthesisVoice[] = [];

function cargar() {
  if (typeof speechSynthesis === 'undefined') return;
  voces = speechSynthesis.getVoices();
}
if (typeof speechSynthesis !== 'undefined') {
  cargar();
  speechSynthesis.addEventListener?.('voiceschanged', cargar);
}

export function vocesEnEspanol(): SpeechSynthesisVoice[] {
  cargar();
  return voces.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('es'));
}

export function mejorVoz(): SpeechSynthesisVoice | undefined {
  const es = vocesEnEspanol();
  for (const pref of PREFERENCIA) {
    const v = es.find((x) => x.lang.replace('_', '-').toLowerCase().startsWith(pref.toLowerCase()));
    if (v) return v;
  }
  return undefined;
}

let ultimo = '';

/** Dice una frase con la voz sintética. Devuelve una promesa que termina al acabar. */
export function decir(texto: string): Promise<void> {
  ultimo = texto;
  return new Promise((listo) => {
    if (typeof speechSynthesis === 'undefined') return listo();
    speechSynthesis.cancel();
    if (!texto) return listo();
    const u = new SpeechSynthesisUtterance(texto);
    const v = mejorVoz();
    if (v) u.voice = v;
    u.lang = v?.lang ?? 'es-CL';
    u.rate = 0.9;
    u.pitch = 1.1;
    // algunos equipos nunca avisan que terminaron: se sigue igual después de un tiempo prudente
    const reloj = setTimeout(listo, 1500 + texto.length * 95);
    u.onend = () => { clearTimeout(reloj); listo(); };
    u.onerror = () => { clearTimeout(reloj); listo(); };
    speechSynthesis.speak(u);
  });
}

/** Repite lo último que se dijo (botón de la oreja). */
export function repetir() {
  if (ultimo) void decir(ultimo);
}

export function detenerVoz() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
