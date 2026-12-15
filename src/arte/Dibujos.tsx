import type { ReactNode } from 'react';
import { C } from './paleta';
import { Mila, COLORES_MAMA } from './Mila';

// Ilustraciones de palabras y frases. Todas con el mismo estilo: formas redondas,
// línea calafate y relleno que puede estar "en gris" (solo línea) o en color.

const L = { stroke: C.calafate, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const p = (color: string) => ({ className: 'p', style: { ['--c' as string]: color } });
const LILA = '#9C86C9';
const LILA_OSCURO = '#7A64AB';
const GRIS_MULA = '#9A93A8';
const GRIS_MULA_OSCURO = '#77708A';

type Fig = (props: { x?: number; y?: number; s?: number }) => ReactNode;
const pos = (x = 0, y = 0, s = 1) => `translate(${x} ${y}) scale(${s})`;

// ---------- piezas (en coordenadas 0..200) ----------
const Ola: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.lago)} d="M10 150 C 20 90, 70 40, 120 50 C 160 58, 176 92, 160 112 C 148 126, 124 118, 130 100 C 134 88, 150 92, 148 100 C 168 90, 150 66, 126 70 C 92 76, 84 120, 100 150 Z" {...L} />
    <path {...p(C.nieve)} d="M130 100 C 134 88, 150 92, 148 100 C 168 90, 150 66, 126 70 C 140 64, 166 72, 164 96 C 160 110, 140 112, 130 100 Z" {...L} strokeWidth={2.5} />
    <path {...p(C.lagoClaro)} d="M10 150 C 60 140, 140 140, 194 150 L 194 170 L 10 170 Z" {...L} />
  </g>
);
const Loma: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.musgo)} d="M6 160 C 40 60, 150 50, 194 160 Z" {...L} />
    <path {...p(C.musgoOscuro)} d="M60 160 C 80 120, 120 112, 150 160 Z" {...L} strokeWidth={2.5} />
    <path {...p(C.nieve)} d="M96 52 c -4 -6 4 -12 8 -6 c 4 -6 12 0 8 6 c 6 4 0 12 -6 8 c -2 6 -10 6 -10 0 c -6 2 -8 -6 0 -8 Z" {...L} strokeWidth={2} />
    <circle cx="104" cy="54" r="3" fill={C.coiron} />
  </g>
);
const Lima: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.musgo)} d="M30 110 C 30 60, 80 40, 120 50 C 168 62, 180 110, 160 140 C 136 172, 50 170, 30 110 Z" {...L} />
    <path {...p('#8BC17A')} d="M60 90 c 10 -14 30 -20 44 -16" fill="none" {...L} strokeWidth={0} />
    <path {...p(C.musgoOscuro)} d="M120 50 C 130 26, 150 18, 172 22 C 166 44, 146 54, 120 50 Z" {...L} />
    <circle {...p('#A6D095')} cx="76" cy="92" r="10" {...L} strokeWidth={0} />
  </g>
);
const Lila: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path d="M100 190 C 100 150, 98 120, 100 96" fill="none" {...L} strokeWidth={4} />
    <path {...p(C.musgo)} d="M100 160 C 70 150, 56 130, 60 116 C 80 118, 98 136, 100 160 Z" {...L} />
    <path {...p(C.musgo)} d="M100 150 C 130 140, 144 122, 140 108 C 120 110, 102 128, 100 150 Z" {...L} />
    {[[100, 30], [84, 48], [116, 48], [70, 68], [100, 64], [130, 68], [84, 86], [116, 86], [100, 102]].map(([cx, cy], i) => (
      <g key={i}>
        <circle {...p(i % 2 ? LILA : LILA_OSCURO)} cx={cx} cy={cy} r="15" {...L} strokeWidth={2.5} />
        <circle cx={cx} cy={cy} r="3" fill={C.coironClaro} />
      </g>
    ))}
  </g>
);
const Miel: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.coironOscuro)} d="M50 70 C 30 100, 34 160, 70 176 C 90 184, 110 184, 130 176 C 166 160, 170 100, 150 70 Z" {...L} />
    <path {...p(C.coiron)} d="M50 70 C 54 92, 70 84, 74 98 C 78 112, 90 112, 92 96 C 94 84, 110 96, 116 86 C 122 78, 140 96, 150 70 Z" {...L} strokeWidth={2.5} />
    <rect {...p(C.notro)} x="40" y="52" width="120" height="22" rx="10" {...L} />
    <path {...p(C.nieve)} d="M48 52 C 60 30, 140 30, 152 52 Z" {...L} />
    <path d="M70 130 q 30 12 60 0" fill="none" stroke={C.coironClaro} strokeWidth="6" strokeLinecap="round" opacity=".7" />
  </g>
);
const Muela: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.nieve)} d="M44 60 C 40 30, 70 24, 84 36 C 94 44, 106 44, 116 36 C 130 24, 160 30, 156 60 C 154 90, 146 104, 140 140 C 136 166, 120 176, 114 156 C 110 140, 108 124, 100 124 C 92 124, 90 140, 86 156 C 80 176, 64 166, 60 140 C 54 104, 46 90, 44 60 Z" {...L} strokeWidth={3.5} />
    <path d="M62 60 C 64 48, 74 44, 82 48" fill="none" stroke={C.cielo} strokeWidth="6" strokeLinecap="round" />
  </g>
);
const Ala: Fig = ({ x, y, s }) => (
  // un pajarito (chincol) con el ala abierta: el ala es lo que se destaca
  <g transform={pos(x, y, s)}>
    <ellipse {...p('#B58A62')} cx="90" cy="120" rx="44" ry="34" {...L} />
    <circle {...p('#B58A62')} cx="136" cy="92" r="24" {...L} />
    <path {...p(C.coiron)} d="M158 90 l 18 6 l -18 6 Z" {...L} strokeWidth={2.5} />
    <circle cx="142" cy="86" r="5" fill={C.calafate} />
    <path {...p('#8A6342')} d="M126 72 c 4 -14 14 -18 20 -14 c -6 2 -10 8 -10 14 Z" {...L} strokeWidth={2} />
    <path {...p(C.notro)} d="M80 112 C 60 70, 40 40, 8 30 C 14 50, 18 64, 30 74 C 18 76, 14 84, 16 92 C 32 92, 40 100, 46 110 C 40 116, 44 124, 52 124 Z" {...L} />
    <path d="M30 74 C 46 84, 60 96, 70 108 M46 110 C 56 112, 64 114, 72 118" fill="none" {...L} strokeWidth={2.2} />
    <path {...p('#8A6342')} d="M46 130 L 14 140 L 22 120 Z" {...L} strokeWidth={2.5} />
    <path d="M84 152 l -4 18 M100 152 l 2 18" {...L} strokeWidth={3} />
  </g>
);
export function Mula({ x = 0, y = 0, s = 1, lengua = false }: { x?: number; y?: number; s?: number; lengua?: boolean }) {
  return (
    <g transform={pos(x, y, s)}>
      <path {...p(GRIS_MULA_OSCURO)} d="M26 96 C 10 110, 8 140, 18 150 C 22 136, 26 120, 34 108 Z" {...L} />
      <rect {...p(GRIS_MULA_OSCURO)} x="40" y="122" width="15" height="58" rx="7" {...L} />
      <rect {...p(GRIS_MULA_OSCURO)} x="104" y="122" width="15" height="58" rx="7" {...L} />
      <path {...p(GRIS_MULA)} d="M30 96 C 30 76, 60 70, 90 72 C 116 72, 134 80, 136 100 C 138 122, 120 136, 86 136 C 50 136, 30 120, 30 96 Z" {...L} />
      <rect {...p(GRIS_MULA)} x="56" y="124" width="15" height="58" rx="7" {...L} />
      <rect {...p(GRIS_MULA)} x="118" y="120" width="15" height="62" rx="7" {...L} />
      <path {...p(GRIS_MULA)} d="M112 92 C 120 70, 130 52, 140 40 L 164 58 C 152 72, 142 92, 136 108 Z" {...L} />
      <path {...p(GRIS_MULA_OSCURO)} d="M140 18 C 128 6, 128 -10, 134 -16 C 146 -6, 152 8, 152 22 Z" {...L} />
      <path {...p(GRIS_MULA)} d="M156 20 C 158 4, 166 -10, 174 -12 C 176 2, 172 16, 164 26 Z" {...L} />
      <path {...p(C.calafate)} d="M118 80 C 124 62, 134 46, 144 34 L 138 30 C 128 42, 118 58, 112 76 Z" {...L} strokeWidth={2} />
      <path {...p(GRIS_MULA)} d="M134 40 C 136 22, 160 14, 172 28 C 182 40, 196 60, 192 72 C 188 82, 170 82, 160 72 C 150 62, 134 56, 134 40 Z" {...L} />
      <ellipse {...p('#C9C3D3')} cx="182" cy="70" rx="12" ry="9" {...L} strokeWidth={2.5} />
      {lengua && <path {...p(C.notro)} d="M178 78 q 2 12 8 10 q 4 -2 0 -10 Z" {...L} strokeWidth={2} />}
      <circle cx="160" cy="40" r="5.5" fill={C.calafate} />
      <circle cx="162" cy="38" r="1.8" fill={C.nieve} />
      {[[40, 176], [56, 178], [104, 176], [118, 178]].map(([a, b], i) => <rect key={i} x={a} y={b} width="15" height="7" rx="3" fill={C.calafate} />)}
    </g>
  );
}

// ---------- láminas completas ----------
function Lamina({ children, ancho = 200, alto = 200, gris, etiqueta }: { children: ReactNode; ancho?: number; alto?: number; gris?: boolean; etiqueta: string }) {
  return <svg viewBox={`0 0 ${ancho} ${alto}`} className={`dibujo ${gris ? 'gris' : ''}`} role="img" aria-label={etiqueta}>{children}</svg>;
}
const Suelo = ({ w = 400 }: { w?: number }) => <path {...p(C.musgo)} d={`M-4 220 C ${w * 0.3} 204, ${w * 0.7} 204, ${w + 4} 220 L ${w + 4} 264 L -4 264 Z`} {...L} />;

type Lam = (gris?: boolean) => ReactNode;

export const DIBUJOS: Record<string, Lam> = {
  ala: (g) => <Lamina gris={g} etiqueta="ala"><Ala /></Lamina>,
  ola: (g) => <Lamina gris={g} etiqueta="ola"><Ola /></Lamina>,
  loma: (g) => <Lamina gris={g} etiqueta="loma"><Loma /></Lamina>,
  lima: (g) => <Lamina gris={g} etiqueta="lima"><Lima /></Lamina>,
  lila: (g) => <Lamina gris={g} etiqueta="lila"><Lila /></Lamina>,
  miel: (g) => <Lamina gris={g} etiqueta="miel"><Miel x={10} y={10} s={0.9} /></Lamina>,
  muela: (g) => <Lamina gris={g} etiqueta="muela"><Muela /></Lamina>,
  mula: (g) => <Lamina gris={g} etiqueta="mula"><Mula x={0} y={20} s={0.95} /></Lamina>,
  mamá: (g) => (
    <Lamina gris={g} etiqueta="mamá">
      <g transform="translate(206 0) scale(-1 1)"><Mila adulta colores={COLORES_MAMA} x={-10} y={-14} ancho={200} alto={220} /></g>
      <Mila x={-8} y={100} ancho={90} alto={99} />
    </Lamina>
  ),
  mila: (g) => <Lamina gris={g} etiqueta="Mila"><Mila x={0} y={-6} ancho={200} alto={210} /></Lamina>,

  'Mila mima a mamá.': (g) => (
    <Lamina gris={g} ancho={400} alto={260} etiqueta="Mila mima a mamá"><Suelo />
      <g transform="translate(400 0) scale(-1 1)"><Mila adulta colores={COLORES_MAMA} x={10} y={6} ancho={220} alto={242} /></g>
      <Mila feliz x={60} y={70} ancho={150} alto={165} />
      <path {...p(C.notro)} d="M196 44 c -6 -10 -20 -4 -14 6 l 14 12 l 14 -12 c 6 -10 -8 -16 -14 -6 Z" {...L} strokeWidth={2} />
    </Lamina>
  ),
  'Mi mamá ama a Mila.': (g) => (
    <Lamina gris={g} ancho={400} alto={260} etiqueta="Mi mamá ama a Mila"><Suelo />
      <g transform="translate(400 0) scale(-1 1)"><Mila adulta feliz colores={COLORES_MAMA} x={10} y={0} ancho={230} alto={252} /></g>
      <Mila x={50} y={90} ancho={140} alto={154} />
      <path {...p(C.notro)} d="M150 30 c -6 -10 -20 -4 -14 6 l 14 12 l 14 -12 c 6 -10 -8 -16 -14 -6 Z" {...L} strokeWidth={2} />
    </Lamina>
  ),
  'Mila lame la miel.': (g) => (
    <Lamina gris={g} ancho={400} alto={260} etiqueta="Mila lame la miel"><Suelo />
      <Mila lengua x={60} y={40} ancho={200} alto={220} />
      <Miel x={238} y={110} s={0.62} />
    </Lamina>
  ),
  'La mula lame la lima.': (g) => (
    <Lamina gris={g} ancho={400} alto={260} etiqueta="La mula lame la lima"><Suelo />
      <Mula x={40} y={52} s={1} lengua />
      <Lima x={244} y={130} s={0.5} />
    </Lamina>
  ),
  'La mula ama la miel.': (g) => (
    <Lamina gris={g} ancho={400} alto={260} etiqueta="La mula ama la miel"><Suelo />
      <Mula x={30} y={52} s={1} />
      <Miel x={250} y={110} s={0.62} />
      <path {...p(C.notro)} d="M236 60 c -6 -10 -20 -4 -14 6 l 14 12 l 14 -12 c 6 -10 -8 -16 -14 -6 Z" {...L} strokeWidth={2} />
    </Lamina>
  ),
  'Mila lame. La mula lame.': (g) => (
    <Lamina gris={g} ancho={400} alto={260} etiqueta="Mila lame y la mula lame"><Suelo />
      <Miel x={150} y={120} s={0.55} />
      <Mila lengua x={-6} y={60} ancho={180} alto={198} />
      <g transform="translate(404 0) scale(-1 1)"><Mula x={6} y={64} s={0.9} lengua /></g>
    </Lamina>
  ),
  '¡Mmm, miel!': (g) => (
    <Lamina gris={g} ancho={400} alto={260} etiqueta="Mmm, miel"><Suelo />
      <Mila feliz x={90} y={30} ancho={210} alto={231} />
      <Miel x={270} y={140} s={0.45} />
    </Lamina>
  ),
};

export const tieneDibujo = (t: string) => t.toLowerCase() in DIBUJOS || t in DIBUJOS;
export const dibujo = (t: string, gris = false) => (DIBUJOS[t] ?? DIBUJOS[t.toLowerCase()])?.(gris) ?? null;
