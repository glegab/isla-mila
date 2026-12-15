import { useEffect, useMemo, useRef, useState } from 'react';
import { Ficha } from '../componentes/Ficha';
import { dibujo } from '../arte/Dibujos';
import { analizar } from '../logica/grafemas';
import { idInstruccion as I, idPalabra, idSonido } from '../logica/catalogo';
import { registrarIntento } from '../datos/progreso';
import { sonar } from '../voz/audio';
import { esperar, mezclar, type PropsJuego } from './comun';

// Arma la palabra: escucha la palabra y la arma, letra por letra, con fichas.
// Cada casilla cuenta como un intento de esa letra.
export function Arma({ act, alTerminar }: PropsJuego<'arma'>) {
  const grafemas = useMemo(() => analizar(act.palabra), [act.palabra]);
  const [fichas] = useState(() => mezclar([...grafemas.map((g, i) => ({ k: i, texto: g.texto, unidad: g.unidad })),
    ...(act.extra ? [{ k: -1, texto: act.extra, unidad: act.extra }] : [])]));
  const [puestas, setPuestas] = useState<number[]>([]); // k de las fichas ya puestas
  const [errores, setErrores] = useState(0); // en la casilla actual
  const [movida, setMovida] = useState<number | null>(null);
  const [pista, setPista] = useState(false);
  const [listo, setListo] = useState(false);
  const t0 = useRef(0);
  const ocupado = useRef(false);
  const sig = puestas.length;
  const terminado = sig >= grafemas.length;

  useEffect(() => {
    void (async () => {
      await sonar([I('arma'), { pausa: 200 }, idPalabra(act.palabra)]);
      setListo(true);
      t0.current = performance.now();
    })();
  }, [act.palabra]);

  const poner = async (k: number, primera: boolean, confusion?: string) => {
    const g = grafemas[sig];
    registrarIntento({ unidad: g.unidad, actividad: 'arma', primerIntento: primera, ms: performance.now() - t0.current, confusion });
    const nuevas = [...puestas, k];
    setPuestas(nuevas);
    setErrores(0);
    setPista(false);
    t0.current = performance.now();
    await sonar([idSonido(g.unidad)]);
    if (nuevas.length >= grafemas.length) {
      ocupado.current = true;
      await esperar(300);
      await sonar([I('arma_bien'), { pausa: 200 }, idPalabra(act.palabra)]);
      await esperar(700);
      alTerminar();
    }
  };

  const tocar = async (f: { k: number; unidad: string }) => {
    if (!listo || ocupado.current || terminado || puestas.includes(f.k)) return;
    const g = grafemas[sig];
    if (f.unidad === g.unidad) {
      // la ficha que corresponde a esta casilla (si hay letras repetidas, cualquiera sirve)
      return void poner(f.k, errores === 0, errores ? 'x' : undefined);
    }
    const e = errores + 1;
    setErrores(e);
    setMovida(f.k);
    setTimeout(() => setMovida(null), 400);
    ocupado.current = true;
    if (e === 1) await sonar([I('otra_vez'), { pausa: 150 }, idSonido(g.unidad)]);
    else if (e === 2) { setPista(true); await sonar([I('pista'), { pausa: 150 }, idSonido(g.unidad)]); }
    else {
      await sonar([I('juntas')]);
      const k = fichas.find((x) => x.unidad === g.unidad && !puestas.includes(x.k))!.k;
      ocupado.current = false;
      registrarIntento({ unidad: g.unidad, actividad: 'arma', primerIntento: false, ms: performance.now() - t0.current, confusion: f.unidad });
      setPuestas((p) => [...p, k]);
      setErrores(0);
      setPista(false);
      await sonar([idSonido(g.unidad)]);
      if (puestas.length + 1 >= grafemas.length) {
        ocupado.current = true;
        await sonar([idPalabra(act.palabra)]);
        await esperar(700);
        alTerminar();
      }
      return;
    }
    ocupado.current = false;
  };

  const correcta = !terminado ? fichas.find((x) => x.unidad === grafemas[sig].unidad && !puestas.includes(x.k))?.k : undefined;
  return (
    <div className={`arma ${listo ? 'listo' : ''}`} data-falta={grafemas[sig]?.texto ?? ''}>
      <div className={`arma-dibujo ${terminado ? 'vivo' : ''}`} aria-hidden="true">{dibujo(act.palabra, !terminado)}</div>
      <div className="arma-casillas" aria-hidden="true">
        {grafemas.map((g, i) => (
          <span key={i} className={`casilla ${i === sig ? 'actual' : ''}`}>{i < sig ? fichas.find((f) => f.k === puestas[i])?.texto : ''}</span>
        ))}
      </div>
      <div className="arma-fichas">
        {fichas.map((f) => (
          <Ficha key={f.k} texto={f.texto} onClick={() => void tocar(f)} deshabilitada={puestas.includes(f.k)}
            className={`${puestas.includes(f.k) ? 'usada' : ''} ${movida === f.k ? 'titubea' : ''} ${pista && f.k === correcta ? 'pista' : ''}`} />
        ))}
      </div>
    </div>
  );
}
