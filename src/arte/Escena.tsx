import type { ReactNode } from 'react';
import { C } from './paleta';
import { Mila } from './Mila';

// Partes de la isla que se pintan una por una, en este orden.
export const PARTES = ['cielo', 'lago', 'montanas', 'loma', 'lenga', 'nido', 'coiron', 'notro'] as const;
export type Parte = (typeof PARTES)[number];
export const NOMBRE_PARTE: Record<Parte, string> = {
  cielo: 'el cielo', lago: 'el lago', montanas: 'las montañas', loma: 'la loma',
  lenga: 'la lenga', nido: 'el nido', coiron: 'el coirón', notro: 'el notro',
};

const L = { stroke: C.calafate, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const v = (c: string) => ({ ['--c' as string]: c });

function Capa({ parte, pintadas, children }: { parte: Parte; pintadas: Set<Parte>; children: ReactNode }) {
  return <g className={`capa ${pintadas.has(parte) ? 'pintada' : 'gris'}`} data-parte={parte}>{children}</g>;
}

function Mata({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  // mata de coirón: hojas finas en abanico
  const hojas = [-40, -25, -12, 0, 12, 25, 40];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {hojas.map((a, i) => (
        <path key={i} className="p" style={v(i % 2 ? C.coiron : C.coironOscuro)} transform={`rotate(${a})`} d="M-4 0 C -5 -30, -2 -50, 0 -58 C 2 -50, 5 -30, 4 0 Z" {...L} strokeWidth={2.2} />
      ))}
    </g>
  );
}

/**
 * Escena de la isla. 'pintadas' indica qué partes ya recuperaron su color.
 * vertical = encuadre angosto para teléfonos en vertical.
 */
export function Escena({ pintadas, vertical = false, conMila = true, milaFeliz = false, milaSalta = false, milaDormida = false }: {
  pintadas: Set<Parte>; vertical?: boolean; conMila?: boolean; milaFeliz?: boolean; milaSalta?: boolean; milaDormida?: boolean;
}) {
  const vb = vertical ? '300 70 470 660' : '0 0 1000 600';
  return (
    <svg className="escena" viewBox={vb} preserveAspectRatio="xMidYMid slice" role="img" aria-label="La isla de Mila">
      <defs>
        <filter id="papel" x="-5%" y="-5%" width="110%" height="115%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor={C.calafate} floodOpacity="0.18" />
        </filter>
      </defs>
      <Capa parte="cielo" pintadas={pintadas}>
        <rect className="p" style={v(C.cielo)} x="-10" y="-10" width="1020" height="840" />
        <circle className="p" style={v(C.coiron)} cx="840" cy="105" r="44" {...L} />
        <path className="p" style={v(C.nieve)} d="M170 140 c -4 -26 30 -34 42 -16 c 8 -22 48 -18 50 8 c 22 -2 28 26 6 30 l -92 0 c -20 0 -22 -22 -6 -22 Z" {...L} />
      </Capa>
      <Capa parte="montanas" pintadas={pintadas}>
        <path className="p" style={v(C.montana)} d="M-10 340 L 110 210 L 200 290 L 330 160 L 470 300 L 580 230 L 700 330 L 820 200 L 1010 340 Z" {...L} />
        <path className="p" style={v(C.nieve)} d="M110 210 L 140 242 L 124 236 L 110 250 L 96 236 L 84 238 Z M330 160 L 372 203 L 350 196 L 332 212 L 312 194 L 290 200 Z M820 200 L 862 232 L 840 228 L 824 244 L 806 228 L 784 232 Z" {...L} strokeWidth={2.5} />
      </Capa>
      <Capa parte="lago" pintadas={pintadas}>
        <path className="p" style={v(C.lago)} d="M-10 330 C 200 318, 800 318, 1010 332 L 1010 440 L -10 440 Z" {...L} />
        <path d="M120 362 h 70 M250 340 h 60 M330 378 h 60 M690 372 h 50" stroke={pintadas.has('lago') ? C.lagoClaro : C.calafate} strokeWidth="4" strokeLinecap="round" opacity={pintadas.has('lago') ? 1 : 0.5} />
      </Capa>
      <Capa parte="loma" pintadas={pintadas}>
        <g filter="url(#papel)">
          <path className="p" style={v(C.musgo)} d="M-10 440 C 160 380, 380 392, 560 420 C 720 444, 860 400, 1010 418 L 1010 820 L -10 820 Z" {...L} />
          <path className="p" style={v(C.musgoOscuro)} d="M-10 530 C 200 480, 520 500, 700 540 C 820 566, 920 530, 1010 520 L 1010 820 L -10 820 Z" {...L} />
        </g>
      </Capa>
      <Capa parte="lenga" pintadas={pintadas}>
        <g filter="url(#papel)">
          <path className="p" style={v(C.tronco)} d="M806 430 C 840 410, 870 396, 902 384 L 906 394 C 874 404, 844 420, 812 444 Z" {...L} />
          <path className="p" style={v(C.tronco)} d="M790 520 C 794 460, 788 400, 772 330 L 790 328 C 800 370, 806 330, 836 300 L 846 310 C 818 340, 812 380, 812 420 C 812 460, 816 500, 822 520 Z" {...L} />
          <path className="p" style={v(C.notro)} d="M700 300 c -40 -10 -40 -66 4 -70 c 0 -44 60 -60 84 -26 c 30 -34 96 -16 90 30 c 40 10 34 72 -8 72 c -10 30 -70 34 -84 8 c -28 20 -90 10 -86 -14 Z" {...L} />
          <path className="p" style={v('#B83A22')} d="M740 250 c 14 -8 30 -6 38 4 M800 230 c 16 -6 30 0 34 12 M760 290 c 16 8 40 6 50 -6" fill="none" {...L} strokeWidth={2.5} />
        </g>
      </Capa>
      <Capa parte="nido" pintadas={pintadas}>
        <path className="p" style={v(C.coironOscuro)} d="M862 376 c 0 22 50 22 50 0 Z" {...L} />
        <circle className="p" style={v(C.cielo)} cx="878" cy="372" r="7" {...L} strokeWidth={2.5} />
        <circle className="p" style={v(C.cielo)} cx="894" cy="371" r="7" {...L} strokeWidth={2.5} />
        <path d="M866 382 l 42 0" stroke={C.calafate} strokeWidth="2.5" />
      </Capa>
      <Capa parte="notro" pintadas={pintadas}>
        <g filter="url(#papel)">
          <path className="p" style={v(C.musgoOscuro)} d="M110 500 c -30 0 -40 -40 -10 -50 c -4 -30 40 -40 54 -14 c 26 -14 56 10 40 34 c 20 16 4 40 -20 32 Z" {...L} />
          {[[112, 452], [150, 446], [176, 474], [128, 484], [96, 476]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <path key={a} className="p" style={v(C.notro)} transform={`rotate(${a})`} d="M0 0 C -4 -6, -3 -14, 0 -16 C 3 -14, 4 -6, 0 0 Z" {...L} strokeWidth={1.8} />
              ))}
            </g>
          ))}
        </g>
      </Capa>
      <Capa parte="coiron" pintadas={pintadas}>
        <Mata x={300} y={470} />
        <Mata x={700} y={462} s={0.85} />
        <Mata x={930} y={500} s={1.1} />
        <Mata x={40} y={540} s={0.9} />
      </Capa>
      {conMila && (
        <g transform="translate(410 262) scale(1.15)">
          <g className={milaSalta ? 'salto' : ''}>
            <Mila feliz={milaFeliz} dormida={milaDormida} ancho={200} alto={220} />
          </g>
        </g>
      )}
    </svg>
  );
}
