import { useEffect, useRef, useState } from 'react';
import { dibujo } from '../arte/Dibujos';
import { Mila } from '../arte/Mila';
import { idInstruccion as I, idPalabra, idSonido } from '../logica/catalogo';
import { registrarIntento } from '../datos/progreso';
import { estaGrabada, sonar, type Paso } from '../voz/audio';
import { esperar, mezclar, type PropsJuego } from './comun';

// ¿Quién suena así? Solo se escucha: ¿cuál empieza igual? / ¿cuál termina igual?
// Primero Mila nombra cada dibujo, para que no tenga que adivinar qué es.
export function Quien({ act, alTerminar }: PropsJuego<'quien'>) {
  const [opciones, setOpciones] = useState(() => mezclar(act.opciones));
  const [nombrando, setNombrando] = useState<string | null>(null);
  const [listo, setListo] = useState(false);
  const [errores, setErrores] = useState(0);
  const [movida, setMovida] = useState<string | null>(null);
  const [elegida, setElegida] = useState<string | null>(null);
  const [pista, setPista] = useState(false);
  const t0 = useRef(0);
  const ocupado = useRef(false);
  const unidad = act.modo === 'rima' ? 'oido:rima' : 'oido:inicio';
  const conSonido = act.modo === 'inicio' && act.sonido && estaGrabada(idSonido(act.sonido));

  const modelo = (): Paso[] => act.modo === 'rima'
    ? [I('quien_rima'), { pausa: 150 }, idPalabra(act.modelo)]
    : conSonido ? [I('quien_inicio_sonido'), { pausa: 200 }, idSonido(act.sonido!)]
      : [I('quien_inicio_palabra'), { pausa: 150 }, idPalabra(act.modelo)];

  useEffect(() => {
    let vivo = true;
    (async () => {
      // se nombra cada dibujo, uno por uno
      for (const o of opciones) {
        if (!vivo) return;
        setNombrando(o);
        await sonar([idPalabra(o)], false);
        await esperar(250);
      }
      if (!vivo) return;
      setNombrando(null);
      await sonar(modelo());
      setListo(true);
      t0.current = performance.now();
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const final = async (primera: boolean, confusion?: string) => {
    ocupado.current = true;
    setElegida(act.correcta);
    registrarIntento({ unidad, actividad: 'quien', primerIntento: primera, ms: performance.now() - t0.current, confusion });
    const par: Paso[] = [act.modo === 'rima' || !conSonido ? idPalabra(act.modelo) : idSonido(act.sonido!), { pausa: 250 }, idPalabra(act.correcta)];
    await sonar([...(primera || errores < 2 ? [I(act.modo === 'rima' ? 'rima_bien' : 'quien_bien'), { pausa: 200 }] : []), ...par]);
    await esperar(600);
    alTerminar();
  };

  const tocar = async (o: string) => {
    if (!listo || ocupado.current || elegida) return;
    if (o === act.correcta) return final(errores === 0, errores ? opciones.find((x) => x !== act.correcta) : undefined);
    const n = errores + 1;
    setErrores(n);
    setMovida(o);
    setTimeout(() => setMovida(null), 400);
    if (n === 1) await sonar([I('otra_vez'), { pausa: 200 }, ...modelo()]);
    else if (n === 2) {
      setOpciones((ops) => ops.filter((x) => x === act.correcta || x === o));
      setPista(true);
      await sonar([I('pista'), { pausa: 200 }, ...modelo()]);
    } else {
      ocupado.current = true;
      await sonar([I('juntas')]);
      registrarIntento({ unidad, actividad: 'quien', primerIntento: false, ms: performance.now() - t0.current, confusion: o });
      setElegida(act.correcta);
      await sonar([act.modo === 'rima' || !conSonido ? idPalabra(act.modelo) : idSonido(act.sonido!), { pausa: 250 }, idPalabra(act.correcta)]);
      await esperar(700);
      alTerminar();
    }
  };

  return (
    <div className={`quien ${listo ? 'listo' : ''}`}>
      <div className="quien-mila" aria-hidden="true"><Mila feliz={!!elegida} /></div>
      {act.modo === 'rima' || !conSonido ? (
        <div className="quien-modelo" aria-hidden="true">{dibujo(act.modelo) ?? <span className="burbuja-oir" />}</div>
      ) : <div className="quien-modelo" aria-hidden="true"><span className="burbuja-oir" /></div>}
      <div className={`quien-opciones n${opciones.length}`}>
        {opciones.map((o) => (
          <button key={o} type="button" aria-label="dibujo"
            className={`tarjeta-dibujo ${nombrando === o ? 'nombrando' : ''} ${elegida === o ? 'elegida' : ''} ${elegida && elegida !== o ? 'se-va' : ''} ${movida === o ? 'titubea' : ''} ${pista && o === act.correcta ? 'pista' : ''}`}
            onClick={() => void tocar(o)}>
            {dibujo(o)}
          </button>
        ))}
      </div>
    </div>
  );
}
