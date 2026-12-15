import { useEffect, useMemo, useRef, useState } from 'react';
import { C } from '../arte/paleta';
import { TRAZOS, aPath, avanzar, cercaDe, completo, largos, type Punto } from '../logica/trazos';
import { idInstruccion as I, idSonido } from '../logica/catalogo';
import { registrarIntento } from '../datos/progreso';
import { estaGrabada, sonar } from '../voz/audio';
import { esperar, type PropsJuego } from './comun';

// Camino de la letra: se traza con el dedo siguiendo la huella, trazo por trazo,
// en el orden y la dirección correctos. La tolerancia es amplia.
export function Camino({ act, alTerminar }: PropsJuego<'camino'>) {
  const trazos = TRAZOS[act.letra];
  const L = useMemo(() => trazos.map(largos), [trazos]);
  const [n, setN] = useState(0); // trazo actual
  const [avance, setAvance] = useState(0);
  const [dibujando, setDibujando] = useState(false);
  const [avisoPunto, setAvisoPunto] = useState(false);
  const [listo, setListo] = useState(false);
  const caja = useRef<SVGSVGElement>(null);
  const ayudas = useRef(0);

  useEffect(() => { void sonar([I('camino')]); }, []);

  const aCaja = (e: React.PointerEvent): Punto => {
    const r = caja.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };

  const terminarTrazo = async () => {
    setDibujando(false);
    if (n + 1 < trazos.length) { setN(n + 1); setAvance(0); return; }
    setListo(true);
    registrarIntento({ unidad: act.letra.toLowerCase(), actividad: 'camino', primerIntento: ayudas.current === 0, ms: 0 });
    const s = idSonido(act.letra.toLowerCase());
    await sonar(estaGrabada(s) ? [s, { pausa: 300 }, I('camino_bien')] : [I('camino_bien')]);
    await esperar(700);
    alTerminar();
  };

  const abajo = (e: React.PointerEvent) => {
    if (listo) return;
    const p = aCaja(e);
    if (!cercaDe(trazos[n], L[n], avance, p)) {
      ayudas.current++;
      setAvisoPunto(true);
      setTimeout(() => setAvisoPunto(false), 400);
      void sonar([I('camino_punto')]);
      return;
    }
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDibujando(true);
    mover(e);
  };
  const mover = (e: React.PointerEvent) => {
    if (!dibujando && e.type === 'pointermove') return;
    const r = avanzar(trazos[n], L[n], avance, aCaja(e));
    if (r.avance !== avance) {
      setAvance(r.avance);
      if (completo(L[n], r.avance)) void terminarTrazo();
    }
  };

  const t = trazos[n];
  const inicioActual = t[Math.max(0, L[n].findIndex((x) => x >= avance))] ?? t[0];
  const largoTotal = L[n][L[n].length - 1];

  return (
    <div className="camino">
      <svg ref={caja} viewBox="0 0 100 100" className="camino-caja" onPointerDown={abajo} onPointerMove={mover}
        onPointerUp={() => setDibujando(false)} onPointerCancel={() => setDibujando(false)} role="img" aria-label={`Traza la letra ${act.letra}`}>
        <defs>
          <marker id="flecha" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse">
            <path d="M1 1 L 9 5 L 1 9" fill="none" stroke={C.lago} strokeWidth="2" strokeLinecap="round" />
          </marker>
        </defs>
        {/* huella de toda la letra */}
        {trazos.map((tr, i) => (
          <path key={i} d={aPath(tr)} fill="none" stroke={listo || i < n ? C.notro : '#E7E3EE'} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" className="huella" />
        ))}
        {!listo && (
          <>
            {/* guía del trazo actual: punteada con flecha */}
            <path d={aPath(t)} fill="none" stroke={C.lago} strokeWidth="1.6" strokeDasharray="3 4" strokeLinecap="round" markerEnd="url(#flecha)" />
            {/* lo avanzado del trazo actual */}
            <path d={aPath(t)} fill="none" stroke={C.notro} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={`${avance} ${largoTotal + 20}`} />
            <circle cx={inicioActual[0]} cy={inicioActual[1]} r="6.5" fill={C.coiron} stroke={C.calafate} strokeWidth="1.5"
              className={avisoPunto ? 'punto-aviso' : ''} />
            <text x={inicioActual[0]} y={inicioActual[1] + 2.6} textAnchor="middle" fontSize="7" fill={C.calafate} fontWeight="700" pointerEvents="none">{n + 1}</text>
          </>
        )}
      </svg>
      {listo && <p className="camino-papel" aria-hidden="true">✏️ 📄</p>}
    </div>
  );
}
