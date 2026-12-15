import { useState } from 'react';
import { Escena } from '../arte/Escena';
import { IconoJugar, IconoOir } from '../arte/Iconos';
import { Boton } from '../componentes/Boton';
import { BotonAdultos } from '../componentes/PuertaAdultos';
import { usarVertical } from '../componentes/usarVertical';
import { usarProgreso } from '../datos/progreso';
import { contenidoDe } from '../logica/lecciones';
import { mundoActual, siguiente as siguienteRuta } from '../logica/planificador';
import { estadoSesion } from '../logica/sesion';
import { idInstruccion as I } from '../logica/catalogo';
import { repetirUltimo, sonar } from '../voz/audio';

// Inicio: la isla con lo que ya pintó, el sendero de lecciones y un solo botón grande.
export function Inicio({ ir }: { ir: (r: string) => void }) {
  const vertical = usarVertical();
  const [p] = usarProgreso();
  const [ocupado, setOcupado] = useState(false);
  const ruta = siguienteRuta(p);
  const siguiente = ruta.replace('leccion/', '');
  // sendero: las lecciones del mundo en que va (y una piedra más para practicar)
  const sendero = p.diagnostico ? contenidoDe(mundoActual(p)).lecciones.map((l) => l.id) : [];
  if (siguiente.startsWith('p-')) sendero.push(siguiente);

  const jugar = async () => {
    if (ocupado) return;
    if (estadoSesion(p.sesion, Date.now()).tipo === 'durmiendo') return ir('durmiendo');
    if (!p.diagnostico) {
      setOcupado(true);
      await sonar([I('bienvenida')]);
    }
    ir(ruta);
  };

  return (
    <main className="pantalla">
      <Escena pintadas={new Set(p.pintadas)} vertical={vertical} />
      <Boton etiqueta="Escuchar otra vez" className="pos-oir" onClick={() => void repetirUltimo()}><IconoOir /></Boton>
      <BotonAdultos alEntrar={() => ir('adultos')} />
      <div className="sendero" aria-hidden="true">
        {sendero.map((l) => (
          <span key={l} className={`${p.leccionesHechas.includes(l) ? 'hecha' : ''} ${l === siguiente ? 'actual' : ''}`} />
        ))}
      </div>
      <Boton etiqueta="Jugar" tipo="principal" className="pos-principal" onClick={() => void jugar()}><IconoJugar /></Boton>
    </main>
  );
}
