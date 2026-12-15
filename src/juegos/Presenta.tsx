import { useEffect, useState } from 'react';
import { Ficha } from '../componentes/Ficha';
import { Boton } from '../componentes/Boton';
import { IconoSiguiente } from '../arte/Iconos';
import { dibujo } from '../arte/Dibujos';
import { idInstruccion as I, idPalabra, idSonido } from '../logica/catalogo';
import { sonar } from '../voz/audio';
import type { PropsJuego } from './comun';

// Se presenta un sonido nuevo: la letra, cómo suena y una palabra que empieza así.
export function Presenta({ act, alTerminar }: PropsJuego<'presenta'>) {
  const [toques, setToques] = useState(0);
  const [verEjemplo, setVerEjemplo] = useState(false);
  const s = idSonido(act.letra);
  const mayus = act.letra.toUpperCase();

  useEffect(() => {
    void sonar([I('presenta'), { pausa: 300 }, s, { pausa: 500 }, s, { pausa: 400 }, idPalabra(act.ejemplo), { pausa: 400 }, I('presenta_toca')],
      true, (i) => { if (i === 6) setVerEjemplo(true); });
  }, [s, act.ejemplo]);

  return (
    <div className="presenta">
      <div className="presenta-letras">
        <Ficha texto={act.letra} className="ficha-gigante" etiqueta={`letra ${act.letra}`}
          onClick={() => { setToques((t) => t + 1); void sonar([s]); }} />
        <Ficha texto={mayus} className="ficha-mayuscula" etiqueta={`mayúscula ${mayus}`}
          onClick={() => { setToques((t) => t + 1); void sonar([s]); }} />
      </div>
      <div className={`presenta-ejemplo ${verEjemplo ? 'visible' : ''}`} onClick={() => void sonar([idPalabra(act.ejemplo)])}>
        {dibujo(act.ejemplo)}
      </div>
      {toques >= 2 && (
        <Boton etiqueta="Seguir" tipo="principal" className="pos-principal" onClick={alTerminar}><IconoSiguiente /></Boton>
      )}
    </div>
  );
}
