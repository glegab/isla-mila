import { useEffect, useRef, useState } from 'react';
import { Juego } from '../componentes/Juego';
import { Ficha } from '../componentes/Ficha';
import { Mila } from '../arte/Mila';
import { dibujo } from '../arte/Dibujos';
import { idInstruccion as I, idPalabra, idSonido } from '../logica/catalogo';
import { decidir, preguntasLetras, preguntasOido, preguntasVocales, sigueConConsonantes, type PreguntaDiag, type Respuesta } from '../logica/diagnostico';
import { cambiarProgreso, progreso } from '../datos/progreso';
import { siguiente } from '../logica/planificador';
import { estaGrabada, sonar, detener } from '../voz/audio';
import { esperar, mezclar, tok } from '../juegos/comun';

const grabadas = (ls: string[]) => ls.filter((l) => estaGrabada(idSonido(l)));

// Diagnóstico: un juego tranquilo de ~3 minutos. No hay "bien" ni "mal":
// cada respuesta recibe el mismo "tok" y se sigue.
export function Diagnostico({ ir }: { ir: (r: string) => void }) {
  const [cola, setCola] = useState<PreguntaDiag[]>(() => [...preguntasOido(), ...preguntasVocales(grabadas(['a', 'e', 'i', 'o', 'u']))]);
  const [i, setI] = useState(-1); // -1 = presentación
  const respuestas = useRef<Respuesta[]>([]);
  const extra = useRef(false);

  useEffect(() => {
    void (async () => {
      await sonar([I('diagnostico_inicio')]);
      setI(0);
    })();
    return () => detener();
  }, []);

  const responder = async (acierto: boolean) => {
    const p = cola[i];
    respuestas.current.push({ pregunta: p, acierto });
    tok();
    let nueva = cola;
    // al terminar las vocales, si las sabe todas, se prueban l y m
    if (i === cola.length - 1 && !extra.current && sigueConConsonantes(respuestas.current)) {
      extra.current = true;
      const lm = grabadas(['m', 'l']);
      if (lm.length) { nueva = [...cola, ...preguntasLetras(lm, ['m', 'l', 'a', 'o', 'e'])]; setCola(nueva); }
    }
    if (i + 1 < nueva.length) { await esperar(350); setI(i + 1); return; }
    // fin
    const d = decidir(respuestas.current, Date.now());
    await cambiarProgreso((q) => ({ ...q, diagnostico: { ...d, fecha: Date.now() } }));
    setI(nueva.length);
    await sonar([I('diagnostico_listo')]);
    await esperar(400);
    ir(siguiente(progreso()));
  };

  const p = i >= 0 ? cola[i] : undefined;
  return (
    <Juego avance={Math.max(0, i)} total={cola.length} alSalir={() => ir('')}>
      {!p && <div className="diag-mila" aria-hidden="true"><Mila feliz={i >= cola.length} /></div>}
      {p && <div className="actividad" data-act={JSON.stringify(p)}><Pregunta key={i} p={p} alResponder={(a) => void responder(a)} /></div>}
    </Juego>
  );
}

function Pregunta({ p, alResponder }: { p: PreguntaDiag; alResponder: (acierto: boolean) => void }) {
  const [opciones] = useState(() => mezclar(p.opciones));
  const [listo, setListo] = useState(false);
  const [elegida, setElegida] = useState<string | null>(null);
  const [nombrando, setNombrando] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      if (p.tipo === 'oido') {
        for (const o of opciones) { if (!vivo) return; setNombrando(o); await sonar([idPalabra(o)], false); await esperar(200); }
        setNombrando(null);
        await sonar([I('quien_inicio_palabra'), { pausa: 150 }, idPalabra(p.modelo)]);
      } else {
        await sonar([I('pesca'), { pausa: 200 }, idSonido(p.sonido)]);
      }
      if (vivo) setListo(true);
    })();
    return () => { vivo = false; };
  }, [p, opciones]);

  const tocar = (o: string) => {
    if (!listo || elegida) return;
    setElegida(o);
    alResponder(p.tipo === 'oido' ? o === p.correcta : o === p.sonido);
  };

  if (p.tipo === 'oido') return (
    <div className={`quien ${listo ? 'listo' : ''}`}>
      <div className="quien-mila" aria-hidden="true"><Mila /></div>
      <div className="quien-modelo" aria-hidden="true"><span className="burbuja-oir" /></div>
      <div className={`quien-opciones n${opciones.length}`}>
        {opciones.map((o) => (
          <button key={o} type="button" aria-label="dibujo" onClick={() => tocar(o)}
            className={`tarjeta-dibujo ${nombrando === o ? 'nombrando' : ''} ${elegida === o ? 'neutra' : ''}`}>{dibujo(o)}</button>
        ))}
      </div>
    </div>
  );
  return (
    <div className={`pesca ${listo ? 'listo' : ''}`}>
      <div className="pesca-agua" aria-hidden="true" />
      <div className="pesca-mila" aria-hidden="true"><Mila /></div>
      <div className="pesca-opciones">
        {opciones.map((o) => (
          <div key={o} className="boya"><span className="sedal" aria-hidden="true" />
            <Ficha texto={o} onClick={() => tocar(o)} className={elegida === o ? 'neutra' : ''} /></div>
        ))}
      </div>
    </div>
  );
}
