import { useEffect, useState } from 'react';
import { Escena, PARTES } from '../arte/Escena';
import { Boton } from '../componentes/Boton';
import { IconoSiguiente } from '../arte/Iconos';
import { usarVertical } from '../componentes/usarVertical';
import { cambiarProgreso } from '../datos/progreso';
import { idInstruccion as I, idPalabra } from '../logica/catalogo';
import { sonar } from '../voz/audio';
import { esperar, type PropsJuego } from './comun';
import { tiempoLectura } from './Lee';

// La fiesta del mundo 3: la niña lee por primera vez el nombre de Mila.
export function Fiesta({ alTerminar }: PropsJuego<'fiesta'>) {
  const vertical = usarVertical();
  const [puede, setPuede] = useState(false);
  const [leido, setLeido] = useState(false);
  const [letras, setLetras] = useState(0);
  const [fin, setFin] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      await sonar([I('lee')]);
      await esperar(tiempoLectura('Mila'));
      if (vivo) setPuede(true);
    })();
    return () => { vivo = false; };
  }, []);

  const leer = async () => {
    if (!puede || leido) return;
    setLeido(true);
    await sonar([idPalabra('Mila')]);
    // las letras se pintan una por una (un solo movimiento a la vez)
    for (let i = 1; i <= 4; i++) { setLetras(i); await esperar(350); }
    void cambiarProgreso((p) => ({ ...p, fiestaMila: true, pintadas: [...PARTES] }));
    await sonar([I('fiesta_mila')]);
    setFin(true);
  };

  return (
    <div className="fiesta">
      <Escena pintadas={new Set(leido ? PARTES : [])} vertical={vertical} milaFeliz={leido} milaSalta={fin} />
      <button type="button" className={`fiesta-nombre ${puede ? 'lista' : ''}`} onClick={() => void leer()} aria-label="Mila" lang="es-CL">
        {'Mila'.split('').map((c, i) => <span key={i} className={i < letras ? `pintada c${i}` : ''}>{c}</span>)}
      </button>
      {fin && <Boton etiqueta="Seguir" tipo="principal" className="pos-principal" onClick={alTerminar}><IconoSiguiente /></Boton>}
    </div>
  );
}
