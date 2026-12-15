import { useEffect, useRef, useState } from 'react';
import { Mila } from '../arte/Mila';
import { idInstruccion as I, idPalabra, idSilaba } from '../logica/catalogo';
import { registrarIntento } from '../datos/progreso';
import { estaGrabada, sonar } from '../voz/audio';
import { esperar, tok, type PropsJuego } from './comun';

// Saltos de sílabas: Mila cruza el río saltando una piedra por cada pedacito.
// Ella dice la palabra en voz alta, toca una piedra por pedacito y luego la orilla.
export function Saltos({ act, alTerminar }: PropsJuego<'saltos'>) {
  const n = act.silabas.length;
  const [piedras, setPiedras] = useState(Math.max(4, n));
  const [pos, setPos] = useState(0); // 0 = orilla; k = piedra k
  const [luz, setLuz] = useState(-1); // piedra que se ilumina al modelar
  const [cruzo, setCruzo] = useState(false);
  const [errores, setErrores] = useState(0);
  const [listo, setListo] = useState(false);
  const t0 = useRef(0);
  const ocupado = useRef(false);
  const conSilabas = act.silabas.every((s) => estaGrabada(idSilaba(s)));

  useEffect(() => {
    void (async () => {
      await sonar([I('saltos'), { pausa: 300 }, idPalabra(act.palabra)]);
      setListo(true);
      t0.current = performance.now();
    })();
  }, [act.palabra]);

  /** Modela los pedacitos: una piedra se ilumina por cada uno. */
  const modelar = async () => {
    if (conSilabas) {
      await sonar(act.silabas.flatMap((s) => [idSilaba(s), { pausa: 280 }]), true, (i) => setLuz(i >= 0 ? Math.floor(i / 2) : -1));
    } else {
      await sonar([idPalabra(act.palabra)]);
      for (let i = 0; i < n; i++) { setLuz(i); tok(); await esperar(520); }
    }
    setLuz(-1);
  };

  const saltar = () => {
    if (!listo || ocupado.current || cruzo) return;
    if (pos >= piedras) return;
    tok(pos % 2 === 1);
    setPos(pos + 1);
  };

  const orilla = async () => {
    if (!listo || ocupado.current || cruzo || pos === 0) return;
    ocupado.current = true;
    if (pos === n) {
      setCruzo(true);
      registrarIntento({ unidad: 'oido:silabas', actividad: 'saltos', primerIntento: errores === 0, ms: performance.now() - t0.current });
      await sonar([I('saltos_bien')]);
      await modelar();
      await esperar(400);
      return alTerminar();
    }
    const e = errores + 1;
    setErrores(e);
    if (e >= 3) {
      // Mila cruza con ella
      await sonar([I('juntas')]);
      setPos(0);
      for (let i = 1; i <= n; i++) { setPos(i); tok(); await (conSilabas ? sonar([idSilaba(act.silabas[i - 1])]) : esperar(500)); }
      setCruzo(true);
      registrarIntento({ unidad: 'oido:silabas', actividad: 'saltos', primerIntento: false, ms: performance.now() - t0.current, confusion: String(pos) });
      await esperar(600);
      return alTerminar();
    }
    setPos(0);
    await sonar([I('saltos_otra')]);
    if (e === 2) setPiedras(n); // pista: quedan justo las piedras necesarias... y la orilla
    await modelar();
    ocupado.current = false;
  };

  const ancho = 100 / (piedras + 2);
  const xMila = cruzo ? (piedras + 1) * ancho : pos * ancho;
  return (
    <div className={`saltos ${listo ? 'listo' : ''}`}>
      <div className="saltos-rio" aria-hidden="true" />
      <div className="saltos-orilla izq" aria-hidden="true" />
      <button type="button" className="saltos-orilla der" aria-label="La otra orilla" onClick={() => void orilla()} />
      {Array.from({ length: piedras }, (_, i) => (
        <button key={i} type="button" aria-label="piedra" onClick={saltar}
          className={`saltos-piedra ${i < pos ? 'pisada' : ''} ${luz === i ? 'luz' : ''}`}
          style={{ left: `${(i + 1) * ancho + ancho / 2}%` }} />
      ))}
      <div className="saltos-mila" aria-hidden="true" style={{ left: `${xMila + ancho / 2}%` }}><Mila feliz={cruzo} /></div>
    </div>
  );
}
