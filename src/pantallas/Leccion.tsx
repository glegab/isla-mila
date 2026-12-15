import { useEffect, useMemo, useRef, useState } from 'react';
import { Juego } from '../componentes/Juego';
import { Escena, type Parte } from '../arte/Escena';
import { Boton } from '../componentes/Boton';
import { IconoCasa, IconoJugar } from '../arte/Iconos';
import { usarVertical } from '../componentes/usarVertical';
import { type Actividad } from '../logica/lecciones';
import { idInstruccion as I, requisitos } from '../logica/catalogo';
import { estadoDe, obtenerLeccion, siguiente as siguienteRuta } from '../logica/planificador';
import { empezarLeccion, terminarLeccion } from '../logica/sesion';
import { cambiarProgreso, progreso } from '../datos/progreso';
import { estaGrabada, detener, sonar } from '../voz/audio';
import { Pesca } from '../juegos/Pesca';
import { Presenta } from '../juegos/Presenta';
import { Camino } from '../juegos/Camino';
import { Puente } from '../juegos/Puente';
import { Lee } from '../juegos/Lee';
import { Libro } from '../juegos/Libro';
import { Fiesta } from '../juegos/Fiesta';
import { Quien } from '../juegos/Quien';
import { Saltos } from '../juegos/Saltos';
import { Arma } from '../juegos/Arma';
import { esperar } from '../juegos/comun';

function Actividad({ act, alTerminar }: { act: Actividad; alTerminar: () => void }) {
  switch (act.tipo) {
    case 'pesca': return <Pesca act={act} alTerminar={alTerminar} />;
    case 'presenta': return <Presenta act={act} alTerminar={alTerminar} />;
    case 'camino': return <Camino act={act} alTerminar={alTerminar} />;
    case 'puente': return <Puente act={act} alTerminar={alTerminar} />;
    case 'lee': return <Lee act={act} alTerminar={alTerminar} />;
    case 'libro': return <Libro act={act} alTerminar={alTerminar} />;
    case 'fiesta': return <Fiesta act={act} alTerminar={alTerminar} />;
    case 'quien': return <Quien act={act} alTerminar={alTerminar} />;
    case 'saltos': return <Saltos act={act} alTerminar={alTerminar} />;
    case 'arma': return <Arma act={act} alTerminar={alTerminar} />;
  }
}

/** Actividades que se pueden usar: las que tienen grabados sus sonidos. */
export const usables = (acts: Actividad[]) => acts.filter((a) => requisitos(a).every(estaGrabada));

export function Leccion({ id, ir }: { id: string; ir: (r: string) => void }) {
  // las lecciones de práctica se generan una vez, al abrirlas
  const leccion = useMemo(() => obtenerLeccion(id, { estado: estadoDe(progreso()), ahora: Date.now(), grabada: estaGrabada }), [id]);
  const acts = useMemo(() => usables(leccion.actividades), [leccion]);
  const [i, setI] = useState(0);
  const [fin, setFin] = useState<{ nuevas: Parte[]; antes: Parte[]; dormir: boolean } | null>(null);

  useEffect(() => {
    void cambiarProgreso((p) => ({ ...p, sesion: empezarLeccion(p.sesion, Date.now()) }));
    return () => detener();
  }, [id]);

  const terminar = () => {
    const p = progreso();
    const r = terminarLeccion(p.sesion ?? empezarLeccion(undefined, Date.now()), Date.now());
    const nuevas = (leccion.pinta ?? []).filter((x) => !p.pintadas.includes(x));
    setFin({ nuevas, antes: p.pintadas, dormir: r.dormir });
    void cambiarProgreso((q) => ({
      ...q,
      sesion: r.sesion,
      leccionesHechas: q.leccionesHechas.includes(leccion.id) ? q.leccionesHechas : [...q.leccionesHechas, leccion.id],
      leccionesCompletadas: q.leccionesCompletadas + 1,
      pintadas: [...new Set([...q.pintadas, ...nuevas])],
    }));
  };

  const siguiente = () => { if (i + 1 < acts.length) setI(i + 1); else terminar(); };

  useEffect(() => { if (!acts.length) terminar(); }, [acts.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (fin) return <FinLeccion {...fin} ir={ir} />;
  if (!acts.length) return null;
  return (
    <Juego avance={i} total={acts.length} alSalir={() => ir('')}>
      {/* data-act: solo para las pruebas automáticas */}
      <div className="actividad" data-act={JSON.stringify(acts[i])}>
        <Actividad key={`${id}-${i}`} act={acts[i]} alTerminar={siguiente} />
      </div>
    </Juego>
  );
}

function FinLeccion({ nuevas, antes, dormir, ir }: { nuevas: Parte[]; antes: Parte[]; dormir: boolean; ir: (r: string) => void }) {
  const vertical = usarVertical();
  const [pintadas, setPintadas] = useState<Parte[]>(antes);
  const [listo, setListo] = useState(false);
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    (async () => {
      await sonar([I('leccion_fin')]);
      // se pinta una parte a la vez
      for (const n of nuevas) { await esperar(400); if (vivo.current) setPintadas((p) => [...p, n]); }
      await esperar(900);
      if (!vivo.current) return;
      if (dormir) ir('dormir');
      else setListo(true);
    })();
    return () => { vivo.current = false; };
  }, [nuevas, dormir, ir]);

  return (
    <main className="pantalla">
      <Escena pintadas={new Set(pintadas)} vertical={vertical} milaFeliz milaSalta={pintadas.length > antes.length} />
      {listo && (
        <>
          <Boton etiqueta="Volver al inicio" className="pos-casa" onClick={() => ir('')}><IconoCasa /></Boton>
          <Boton etiqueta="Otra lección" tipo="principal" className="pos-principal"
            onClick={() => ir(siguienteRuta(progreso()))}>
            <IconoJugar />
          </Boton>
        </>
      )}
    </main>
  );
}
