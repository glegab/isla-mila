import { useEffect, useRef, useState } from 'react';
import { IconoCandado } from '../arte/Iconos';

// Botón discreto: hay que mantenerlo presionado 3 segundos y luego resolver una suma.
export function BotonAdultos({ alEntrar }: { alEntrar: () => void }) {
  const [progreso, setProgreso] = useState(0);
  const [pregunta, setPregunta] = useState<{ a: number; b: number; opciones: number[] } | null>(null);
  const t0 = useRef<number | null>(null);
  const raf = useRef(0);

  const avanzar = () => {
    if (t0.current === null) return;
    const p = Math.min(1, (performance.now() - t0.current) / 3000);
    setProgreso(p);
    if (p >= 1) {
      t0.current = null;
      const a = 6 + Math.floor(Math.random() * 7);
      const b = 5 + Math.floor(Math.random() * 7);
      const ok = a + b;
      const opciones = [ok, ok + 2, ok - 3].sort(() => Math.random() - 0.5);
      setPregunta({ a, b, opciones });
      setProgreso(0);
    } else raf.current = requestAnimationFrame(avanzar);
  };
  const empezar = () => { t0.current = performance.now(); raf.current = requestAnimationFrame(avanzar); };
  const soltar = () => { t0.current = null; cancelAnimationFrame(raf.current); setProgreso(0); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <>
      <button
        type="button"
        className="boton-adultos"
        aria-label="Zona de adultos: mantener presionado"
        onPointerDown={empezar}
        onPointerUp={soltar}
        onPointerLeave={soltar}
        onPointerCancel={soltar}
        onContextMenu={(e) => e.preventDefault()}
      >
        <svg viewBox="0 0 64 64" className="anillo" aria-hidden="true">
          <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray={`${progreso * 182} 182`} transform="rotate(-90 32 32)" />
        </svg>
        <IconoCandado />
      </button>
      {pregunta && (
        <div className="velo" role="dialog" aria-label="Pregunta para adultos">
          <div className="tarjeta-adulto">
            <p>Para adultos: ¿cuánto es {pregunta.a} + {pregunta.b}?</p>
            <div className="fila">
              {pregunta.opciones.map((o) => (
                <button key={o} type="button" className="boton-texto" onClick={() => { setPregunta(null); if (o === pregunta.a + pregunta.b) alEntrar(); }}>{o}</button>
              ))}
            </div>
            <button type="button" className="boton-texto discreto" onClick={() => setPregunta(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </>
  );
}
