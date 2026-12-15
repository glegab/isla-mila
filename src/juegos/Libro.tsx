import { useEffect, useRef, useState } from 'react';
import { TextoLeible } from '../componentes/Texto';
import { Boton } from '../componentes/Boton';
import { IconoSiguiente } from '../arte/Iconos';
import { dibujo } from '../arte/Dibujos';
import { Mila } from '../arte/Mila';
import { LIBROS } from '../logica/lecciones';
import { idInstruccion as I, idTexto } from '../logica/catalogo';
import { registrarIntento } from '../datos/progreso';
import { sonar } from '../voz/audio';
import { esperar, mezclar, type PropsJuego } from './comun';
import { tiempoLectura } from './Lee';

// Minilibro: un cuento que puede leer completo. En cada página el dibujo está
// tapado hasta que lee; al tocarlo se destapa y se escucha la frase como confirmación.
export function Libro({ act, alTerminar }: PropsJuego<'libro'>) {
  const libro = LIBROS[act.libro];
  const [pag, setPag] = useState(-1); // -1 = portada
  if (pag >= libro.paginas.length) return <Pregunta act={act} alTerminar={alTerminar} />;
  return <Pagina key={pag} libro={libro} pag={pag} alSeguir={() => setPag(pag + 1)} />;
}

/** Una página: cada una parte con el dibujo tapado (su estado nace de nuevo). */
function Pagina({ libro, pag, alSeguir }: { libro: (typeof LIBROS)[string]; pag: number; alSeguir: () => void }) {
  const [destapado, setDestapado] = useState(false);
  const [puedeDestapar, setPuedeDestapar] = useState(false);
  const [listoPag, setListoPag] = useState(false);
  const texto = pag < 0 ? libro.titulo : libro.paginas[pag].texto;

  useEffect(() => {
    let vivo = true;
    (async () => {
      if (pag === -1) await sonar([I('libro_inicio')]);
      else if (pag === 0) await sonar([I('libro_pagina')]);
      await esperar(Math.min(4000, tiempoLectura(texto) * 0.6));
      if (vivo) setPuedeDestapar(true);
    })();
    return () => { vivo = false; };
  }, [pag, texto]);

  const destapar = async () => {
    if (!puedeDestapar || destapado) return;
    setDestapado(true);
    await sonar([idTexto(texto)]);
    setListoPag(true);
  };

  const dib = pag < 0 ? null : libro.paginas[pag].dibujo;
  return (
    <div className="libro">
      <div className={`pagina ${pag < 0 ? 'portada' : ''}`}>
        <TextoLeible texto={texto} tam="libro" />
        <button type="button" className={`ventana ${destapado ? 'destapada' : ''} ${puedeDestapar ? 'lista' : ''}`} onClick={() => void destapar()} aria-label="Destapar el dibujo">
          {destapado ? (pag < 0 ? <Mila feliz /> : dibujo(dib!)) : <span className="tapa" aria-hidden="true" />}
        </button>
      </div>
      {listoPag && (
        <Boton etiqueta="Dar vuelta la página" tipo="principal" className="pos-principal" onClick={alSeguir}><IconoSiguiente /></Boton>
      )}
    </div>
  );
}

function Pregunta({ act, alTerminar }: PropsJuego<'libro'>) {
  const p = LIBROS[act.libro].pregunta;
  const [opciones, setOpciones] = useState(() => mezclar(p.opciones));
  const [errores, setErrores] = useState(0);
  const [elegida, setElegida] = useState<string | null>(null);
  const t0 = useRef(performance.now());

  useEffect(() => { void sonar([I(p.instruccion)]); }, [p.instruccion]);

  const tocar = async (o: string) => {
    if (elegida) return;
    if (o === p.correcta || errores >= 2) {
      setElegida(p.correcta);
      registrarIntento({ unidad: `comprension:${act.libro}`, actividad: 'libro', primerIntento: errores === 0 && o === p.correcta, ms: performance.now() - t0.current, confusion: o === p.correcta ? undefined : o });
      await sonar([idTexto(p.correcta), { pausa: 300 }, I('libro_fin')]);
      await esperar(600);
      alTerminar();
      return;
    }
    const n = errores + 1;
    setErrores(n);
    if (n === 2) setOpciones((ops) => ops.filter((x) => x === p.correcta || x === o));
    await sonar([I('otra_vez'), { pausa: 200 }, I(p.instruccion)]);
  };

  return (
    <div className="lee pregunta">
      <div className="pregunta-mila" aria-hidden="true"><Mila /></div>
      <div className={`lee-opciones visible n${opciones.length}`}>
        {opciones.map((o) => (
          <button key={o} type="button" className={`tarjeta-dibujo ${elegida === o ? 'elegida' : ''} ${elegida && elegida !== o ? 'se-va' : ''}`} onClick={() => void tocar(o)} aria-label={o}>
            {dibujo(o, false)}
          </button>
        ))}
      </div>
    </div>
  );
}
