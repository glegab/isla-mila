import { useEffect, useRef, useState } from 'react';
import { Ficha } from '../componentes/Ficha';
import { Mila } from '../arte/Mila';
import { C } from '../arte/paleta';
import { dibujo } from '../arte/Dibujos';
import { idInstruccion as I, idPalabra, idSilaba, idSonido } from '../logica/catalogo';
import { unir } from '../logica/lecciones';
import { registrarIntento } from '../datos/progreso';
import { sonar, type Paso } from '../voz/audio';
import { esperar, type PropsJuego } from './comun';

// El puente: se arrastra la primera ficha hasta la segunda y, al juntarse,
// suenan unidas: mmm… aaa… ¡ma! (o lo… ma… ¡loma!). Es el corazón de la app.
export function Puente({ act, alTerminar }: PropsJuego<'puente'>) {
  const [a, b] = act.partes;
  const letras = act.partes.every((p) => p.length === 1);
  const idParte = (p: string) => (letras ? idSonido(p) : idSilaba(p));
  const unido = unir(act.partes);
  const idUnido = act.palabra ? idPalabra(act.palabra) : idSilaba(unido);

  const [dx, setDx] = useState(0);
  const [arrastrando, setArrastrando] = useState(false);
  const [unidas, setUnidas] = useState(false);
  const [marca, setMarca] = useState<number>(-1); // 0, 1 o 2 (ambas)
  const [cruzada, setCruzada] = useState(false);
  const [verDibujo, setVerDibujo] = useState(false);
  const [demo, setDemo] = useState(act.modo === 'muestra');
  const [ayuda, setAyuda] = useState(act.modo !== 'sola');
  const max = useRef(0);
  const x0 = useRef(0);
  const fichaA = useRef<HTMLDivElement>(null);
  const fichaB = useRef<HTMLDivElement>(null);
  const fallos = useRef(0);

  const medir = () => {
    const ra = fichaA.current!.getBoundingClientRect();
    const rb = fichaB.current!.getBoundingClientRect();
    max.current = rb.left - ra.right + 4;
  };

  // Lo que suena al juntarse, con cada parte iluminada mientras suena
  const mezcla = (): Paso[] => [idParte(a), idParte(b), { pausa: 150 }, idUnido];
  const marcar = (i: number) => setMarca((m) => (i === 0 ? 0 : i === 1 ? 1 : i === 3 ? 2 : i === -1 ? -1 : m));

  useEffect(() => {
    let vivo = true;
    (async () => {
      if (act.modo === 'muestra') {
        await sonar([I('puente_muestra')]);
        if (!vivo) return;
        medir();
        await sonar([idParte(a)]);
        setDx(max.current);
        await esperar(450);
        setUnidas(true);
        await sonar(mezcla().slice(1), true, (i) => setMarca(i === 0 ? 1 : i === 2 ? 2 : i === -1 ? -1 : 1));
        await esperar(600);
        if (!vivo) return;
        setUnidas(false); setMarca(-1); setDx(0); setDemo(false);
        await esperar(450);
        await sonar([letras ? I('puente') : I('puente_silabas')]);
      } else {
        await sonar([letras ? I('puente') : I('puente_silabas')]);
      }
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const juntar = async () => {
    setUnidas(true);
    setArrastrando(false);
    setDx(max.current);
    if (act.modo === 'sola') {
      // lo dice ella primero; después se comprueba escuchando
      await sonar([I('puente_dilo')]);
      await esperar(2500);
    }
    await sonar(mezcla(), true, marcar);
    if (act.palabra) setVerDibujo(true);
    setCruzada(true);
    registrarIntento({ unidad: unido, actividad: 'puente', primerIntento: fallos.current === 0, ms: 0 });
    await sonar([I('puente_bien')]);
    await esperar(500);
    alTerminar();
  };

  const abajo = (e: React.PointerEvent) => {
    if (demo || unidas) return;
    medir();
    x0.current = e.clientX - dx;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setArrastrando(true);
    setMarca(0);
    void sonar([idParte(a)], false, (i) => { if (i === -1) setMarca(-1); });
  };
  const mover = (e: React.PointerEvent) => {
    if (!arrastrando) return;
    const d = Math.max(0, Math.min(max.current, e.clientX - x0.current));
    setDx(d);
    if (d >= max.current - 10) void juntar();
  };
  const soltar = () => {
    if (!arrastrando || unidas) return;
    setArrastrando(false);
    if (dx > 8) fallos.current++;
    setDx(0);
    setAyuda(true);
  };

  return (
    <div className={`puente ${unidas ? 'unidas' : ''}`}>
      <svg className="puente-fondo" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="0" width="1000" height="600" fill={C.cielo} />
        <path d="M0 470 C 300 450, 700 450, 1000 470 L 1000 600 L 0 600 Z" fill={C.lago} stroke={C.calafate} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d="M-10 380 L 300 380 C 330 380, 340 400, 330 600 L -10 600 Z" fill={C.musgo} stroke={C.calafate} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d="M1010 380 L 700 380 C 670 380, 660 400, 670 600 L 1010 600 Z" fill={C.musgo} stroke={C.calafate} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <rect x="300" y="392" width="400" height="18" rx="6" fill={unidas ? C.coironOscuro : 'none'} stroke={C.calafate} strokeWidth="3" strokeDasharray={unidas ? 'none' : '12 10'} vectorEffect="non-scaling-stroke" className="tablon" />
      </svg>
      {verDibujo && act.palabra && <div className="puente-dibujo">{dibujo(act.palabra)}</div>}
      <div className={`puente-mila ${cruzada ? 'cruzada' : ''}`} aria-hidden="true"><Mila feliz={cruzada} /></div>
      <div className="puente-fila">
        <div ref={fichaA} className={`puente-ficha movil ${arrastrando ? 'arrastrando' : ''} ${demo || !arrastrando ? 'suave' : ''}`}
          style={{ transform: `translateX(${dx}px)` }} onPointerDown={abajo} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
          <Ficha texto={a} className={marca === 0 || marca === 2 ? 'sonando' : ''} etiqueta={`Arrastra ${a}`} />
          {ayuda && !unidas && !demo && <span className="flecha-ayuda" aria-hidden="true">→</span>}
        </div>
        <div ref={fichaB} className="puente-ficha">
          <Ficha texto={b} className={marca === 1 || marca === 2 ? 'sonando' : ''} onClick={() => !unidas && void sonar([idParte(b)])} />
        </div>
      </div>
    </div>
  );
}
