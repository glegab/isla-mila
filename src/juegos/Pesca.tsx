import { useEffect, useRef, useState } from 'react';
import { Ficha } from '../componentes/Ficha';
import { idInstruccion as I, idSonido } from '../logica/catalogo';
import { registrarIntento } from '../datos/progreso';
import { sonar } from '../voz/audio';
import { Mila } from '../arte/Mila';
import { esperar, mezclar, type PropsJuego } from './comun';

// Pesca de letras: escucha un sonido y pesca la letra que suena así.
export function Pesca({ act, alTerminar }: PropsJuego<'pesca'>) {
  const [opciones, setOpciones] = useState(() => mezclar(act.opciones));
  const [errores, setErrores] = useState(0);
  const [movida, setMovida] = useState<string | null>(null); // la que se mueve suavemente (error)
  const [pescada, setPescada] = useState<string | null>(null);
  const [pista, setPista] = useState(false);
  const t0 = useRef(performance.now());
  const ocupado = useRef(false);
  const sonido = idSonido(act.sonido);

  useEffect(() => { void sonar([I('pesca'), { pausa: 250 }, sonido]); }, [sonido]);

  const ganar = async (primera: boolean, confusion?: string) => {
    ocupado.current = true;
    setPescada(act.sonido);
    registrarIntento({ unidad: act.sonido, actividad: 'pesca', primerIntento: primera, ms: performance.now() - t0.current, confusion });
    await sonar(primera || errores < 2 ? [I('pesca_bien'), sonido] : [sonido]);
    await esperar(500);
    alTerminar();
  };

  const tocar = async (o: string) => {
    if (ocupado.current || pescada) return;
    if (o === act.sonido) return ganar(errores === 0, errores ? opciones.find((x) => x !== act.sonido) : undefined);
    const n = errores + 1;
    setErrores(n);
    setMovida(o);
    setTimeout(() => setMovida(null), 400);
    if (n === 1) {
      await sonar([I('otra_vez'), { pausa: 200 }, sonido]);
    } else if (n === 2) {
      // quedan dos opciones y se muestra la pista
      const otra = mezclar(opciones.filter((x) => x !== act.sonido && x !== o))[0] ?? o;
      setOpciones((ops) => ops.filter((x) => x === act.sonido || x === otra));
      setPista(true);
      await sonar([I('pista'), { pausa: 200 }, sonido]);
    } else {
      // tercera vez: Mila la pesca con ella
      ocupado.current = true;
      await sonar([I('juntas')]);
      setPescada(act.sonido);
      registrarIntento({ unidad: act.sonido, actividad: 'pesca', primerIntento: false, ms: performance.now() - t0.current, confusion: o });
      await sonar([sonido]);
      await esperar(600);
      alTerminar();
    }
  };

  return (
    <div className="pesca">
      <div className="pesca-agua" aria-hidden="true" />
      <div className="pesca-mila" aria-hidden="true"><Mila /></div>
      <div className="pesca-opciones">
        {opciones.map((o) => (
          <div key={o} className={`boya ${pescada === o ? 'pescada' : ''} ${pescada && pescada !== o ? 'se-va' : ''}`}>
            <span className="sedal" aria-hidden="true" />
            <Ficha texto={o} onClick={() => void tocar(o)}
              className={`${movida === o ? 'titubea' : ''} ${pista && o === act.sonido ? 'pista' : ''}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
