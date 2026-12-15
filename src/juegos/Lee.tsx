import { useEffect, useRef, useState } from 'react';
import { TextoLeible, segmentar } from '../componentes/Texto';
import { dibujo } from '../arte/Dibujos';
import { idInstruccion as I, idSonido, idTexto } from '../logica/catalogo';
import { registrarIntento } from '../datos/progreso';
import { sonar, type Paso } from '../voz/audio';
import { esperar, mezclar, type PropsJuego } from './comun';

/** Tiempo de quietud para leer antes de que aparezcan los dibujos. */
export const tiempoLectura = (t: string) => Math.min(9000, 1800 + t.replace(/[^\p{L}]/gu, '').length * 450);

/** Pasos de la pista: sonido por sonido (palabras) o palabra por palabra (frases), y luego todo junto. */
export function pasosPista(texto: string): { pasos: Paso[]; marcas: { seg?: number; palabra?: number }[] } {
  const segs = segmentar(texto);
  const pasos: Paso[] = [];
  const marcas: { seg?: number; palabra?: number }[] = [];
  const frase = /\s/.test(texto.trim());
  if (!frase) {
    segs.forEach((s, i) => { if (s.unidad) { pasos.push(idSonido(s.unidad)); marcas.push({ seg: i }); pasos.push({ pausa: 120 }); marcas.push({ seg: i }); } });
  } else {
    const palabras = texto.match(/\p{L}+/gu) ?? [];
    palabras.forEach((p, i) => { pasos.push(idTexto(p)); marcas.push({ palabra: i }); pasos.push({ pausa: 150 }); marcas.push({ palabra: i }); });
  }
  pasos.push({ pausa: 250 }); marcas.push({});
  pasos.push(idTexto(texto)); marcas.push({});
  return { pasos, marcas };
}

// Lee y descubre: se lee la palabra o frase SIN imagen; después se elige su dibujo,
// y recién entonces el dibujo se pinta y cobra vida.
export function Lee({ act, alTerminar }: PropsJuego<'lee'>) {
  const frase = /\s/.test(act.texto.trim());
  const [opciones, setOpciones] = useState(() => mezclar(act.opciones));
  const [verOpciones, setVerOpciones] = useState(false);
  const [errores, setErrores] = useState(0);
  const [elegida, setElegida] = useState<string | null>(null);
  const [movida, setMovida] = useState<string | null>(null);
  const [marca, setMarca] = useState<{ seg?: number; palabra?: number }>({});
  const t0 = useRef(0);
  const ocupado = useRef(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      await sonar([I(frase ? 'lee_frase' : 'lee')]);
      await esperar(tiempoLectura(act.texto)); // quietud total mientras lee
      if (!vivo) return;
      setVerOpciones(true);
      t0.current = performance.now();
    })();
    return () => { vivo = false; };
  }, [act.texto, frase]);

  const pista = async () => {
    const { pasos, marcas } = pasosPista(act.texto);
    await sonar(pasos, true, (i) => setMarca(i >= 0 ? marcas[i] : {}));
  };

  const ganar = async (primera: boolean, confusion?: string) => {
    ocupado.current = true;
    setElegida(act.texto);
    registrarIntento({ unidad: act.texto, actividad: 'lee', primerIntento: primera, ms: performance.now() - t0.current, confusion });
    await sonar([I('lee_bien'), { pausa: 150 }, idTexto(act.texto)]);
    await esperar(900);
    alTerminar();
  };

  const tocar = async (o: string) => {
    if (ocupado.current || elegida) return;
    if (o === act.texto) return ganar(errores === 0);
    const n = errores + 1;
    setErrores(n);
    setMovida(o);
    setTimeout(() => setMovida(null), 400);
    if (n === 1) {
      await sonar([I('lee_otra_vez')]);
    } else if (n === 2) {
      setOpciones((ops) => (ops.length > 2 ? ops.filter((x) => x === act.texto || x === o) : ops));
      await sonar([I('pista')]);
      await pista();
    } else {
      ocupado.current = true;
      await sonar([I('juntas')]);
      await pista();
      setElegida(act.texto);
      registrarIntento({ unidad: act.texto, actividad: 'lee', primerIntento: false, ms: performance.now() - t0.current, confusion: o });
      await esperar(1200);
      alTerminar();
    }
  };

  return (
    <div className={`lee ${frase ? 'lee-frase' : ''}`}>
      <TextoLeible texto={act.texto} tam={frase ? 'frase' : 'palabra'} marca={marca.seg} marcaPalabra={marca.palabra} />
      <div className={`lee-opciones n${opciones.length} ${verOpciones ? 'visible' : ''}`}>
        {verOpciones && opciones.map((o) => (
          <button key={o} type="button" aria-label="dibujo"
            className={`tarjeta-dibujo ${elegida === o ? 'elegida' : ''} ${elegida && elegida !== o ? 'se-va' : ''} ${movida === o ? 'titubea' : ''}`}
            onClick={() => void tocar(o)}>
            {dibujo(o, elegida !== o)}
          </button>
        ))}
      </div>
    </div>
  );
}
