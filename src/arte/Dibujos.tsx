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


// ---------- piezas de los mundos 1 y 2 ----------
const CAFE = '#8A6342';
const CAFE_CLARO = '#C69C72';
const GRIS_ELEFANTE = '#A3B4C6';
const Oso: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <ellipse {...p(CAFE)} cx="100" cy="135" rx="54" ry="48" {...L} />
    <ellipse {...p(CAFE_CLARO)} cx="100" cy="145" rx="30" ry="28" {...L} strokeWidth={2.5} />
    <circle {...p(CAFE)} cx="62" cy="40" r="16" {...L} /><circle {...p(CAFE)} cx="138" cy="40" r="16" {...L} />
    <circle {...p(CAFE)} cx="100" cy="72" r="44" {...L} />
    <ellipse {...p(CAFE_CLARO)} cx="100" cy="88" rx="20" ry="15" {...L} strokeWidth={2.5} />
    <ellipse cx="100" cy="81" rx="7" ry="5" fill={C.calafate} />
    <path d="M94 94 q 6 5 12 0" fill="none" {...L} strokeWidth={2.5} />
    <circle cx="84" cy="64" r="5.5" fill={C.calafate} /><circle cx="116" cy="64" r="5.5" fill={C.calafate} />
    <ellipse {...p(CAFE)} cx="66" cy="176" rx="18" ry="12" {...L} /><ellipse {...p(CAFE)} cx="134" cy="176" rx="18" ry="12" {...L} />
  </g>
);
const Uva: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path d="M100 40 C 100 30, 104 22, 112 16" fill="none" {...L} strokeWidth={4} />
    <path {...p(C.musgo)} d="M104 34 C 120 14, 150 16, 160 30 C 140 42, 120 42, 104 34 Z" {...L} />
    {[[76, 58], [100, 56], [124, 58], [64, 84], [88, 82], [112, 82], [136, 84], [76, 108], [100, 108], [124, 108], [88, 132], [112, 132], [100, 156]].map(([cx, cy], i) => (
      <circle key={i} {...p(i % 3 ? LILA_OSCURO : LILA)} cx={cx} cy={cy} r="15" {...L} strokeWidth={2.5} />
    ))}
  </g>
);
const Elefante: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <rect {...p(GRIS_ELEFANTE)} x="40" y="120" width="22" height="50" rx="10" {...L} />
    <rect {...p(GRIS_ELEFANTE)} x="96" y="120" width="22" height="50" rx="10" {...L} />
    <ellipse {...p(GRIS_ELEFANTE)} cx="80" cy="110" rx="62" ry="44" {...L} />
    <path d="M18 100 q -8 10 -4 22" fill="none" {...L} />
    <rect {...p(GRIS_ELEFANTE)} x="60" y="130" width="22" height="44" rx="10" {...L} />
    <rect {...p(GRIS_ELEFANTE)} x="114" y="126" width="22" height="48" rx="10" {...L} />
    <circle {...p(GRIS_ELEFANTE)} cx="140" cy="78" r="34" {...L} />
    <path {...p(GRIS_ELEFANTE)} d="M166 90 C 182 110, 186 140, 176 166 C 172 176, 186 182, 190 170 C 198 140, 192 104, 172 80 Z" {...L} />
    <path {...p('#C3D0DE')} d="M126 56 C 96 40, 82 70, 92 98 C 104 116, 124 104, 128 90 Z" {...L} />
    <circle cx="150" cy="70" r="5" fill={C.calafate} />
  </g>
);
const Isla: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <rect {...p(C.lago)} x="6" y="120" width="188" height="60" rx="14" {...L} />
    <path {...p(C.coiron)} d="M34 132 C 50 96, 150 96, 166 132 Z" {...L} />
    <path {...p(C.musgo)} d="M60 112 C 76 92, 124 92, 140 112 Z" {...L} strokeWidth={2.5} />
    <path {...p(C.tronco)} d="M96 104 L 98 62 L 106 62 L 108 104 Z" {...L} strokeWidth={2.5} />
    <path {...p(C.musgoOscuro)} d="M70 62 c -16 -6 -14 -30 4 -30 c 2 -20 30 -24 36 -8 c 16 -10 36 2 30 18 c 14 8 6 28 -10 24 c -10 12 -40 10 -60 -4 Z" {...L} strokeWidth={2.5} />
    <path d="M30 156 h 26 M120 162 h 30" stroke={C.lagoClaro} strokeWidth="4" strokeLinecap="round" />
  </g>
);
const Iglu: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.nieve)} d="M20 160 C 20 70, 180 70, 180 160 Z" {...L} />
    <path {...p(C.cielo)} d="M80 160 C 80 124, 120 124, 120 160 Z" {...L} />
    <clipPath id="cupula-iglu"><path d="M20 160 C 20 70, 180 70, 180 160 Z" /></clipPath>
    <path clipPath="url(#cupula-iglu)" d="M10 130 H 190 M10 104 H 190 M60 104 V 130 M100 80 V 104 M140 104 V 130 M44 130 V 160 M156 130 V 160" fill="none" {...L} strokeWidth={2} />
    <path {...p(C.cielo)} d="M4 160 H 196 V 176 H 4 Z" {...L} />
  </g>
);
const Sol: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} {...p(C.coironOscuro)} transform={`rotate(${i * 36} 100 100)`} d="M92 26 L 100 6 L 108 26 Z" {...L} strokeWidth={2.5} />
    ))}
    <circle {...p(C.coiron)} cx="100" cy="100" r="58" {...L} />
  </g>
);
const Sapo: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.musgoOscuro)} d="M30 160 C 20 130, 50 120, 62 140 L 70 166 Z M170 160 C 180 130, 150 120, 138 140 L 130 166 Z" {...L} />
    <ellipse {...p(C.musgo)} cx="100" cy="126" rx="62" ry="44" {...L} />
    <ellipse {...p('#B9D8A8')} cx="100" cy="140" rx="38" ry="24" {...L} strokeWidth={2.5} />
    <circle {...p(C.musgo)} cx="70" cy="84" r="20" {...L} /><circle {...p(C.musgo)} cx="130" cy="84" r="20" {...L} />
    <circle cx="70" cy="82" r="8" fill={C.calafate} /><circle cx="130" cy="82" r="8" fill={C.calafate} />
    <path d="M78 116 q 22 14 44 0" fill="none" {...L} />
    <path {...p(C.musgoOscuro)} d="M56 168 h 30 l -6 -10 Z M114 168 h 30 l -6 -10 Z" {...L} strokeWidth={2.5} />
  </g>
);
const Pato: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.coiron)} d="M30 120 C 30 160, 70 176, 110 176 C 150 176, 172 150, 168 120 C 150 130, 120 126, 104 110 C 80 100, 40 96, 30 120 Z" {...L} />
    <path {...p(C.coironOscuro)} d="M70 126 C 90 116, 120 124, 130 140 C 110 150, 84 146, 70 126 Z" {...L} strokeWidth={2.5} />
    <circle {...p(C.coiron)} cx="132" cy="70" r="34" {...L} />
    <path {...p(C.notro)} d="M160 70 C 176 66, 192 72, 194 80 C 184 88, 168 88, 158 82 Z" {...L} />
    <circle cx="140" cy="62" r="5.5" fill={C.calafate} /><circle cx="142" cy="60" r="1.8" fill={C.nieve} />
  </g>
);
const Luna: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.coironClaro)} d="M120 20 C 70 26, 40 70, 48 116 C 56 160, 100 186, 146 176 C 102 168, 76 132, 78 96 C 80 60, 98 32, 120 20 Z" {...L} />
    <circle {...p(C.coiron)} cx="160" cy="50" r="6" {...L} strokeWidth={2} />
    <circle {...p(C.coiron)} cx="150" cy="110" r="4" {...L} strokeWidth={2} />
  </g>
);
const Pera: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p('#B8C95A')} d="M100 40 C 80 40, 74 64, 76 82 C 78 100, 46 112, 46 144 C 46 176, 80 188, 100 188 C 120 188, 154 176, 154 144 C 154 112, 122 100, 124 82 C 126 64, 120 40, 100 40 Z" {...L} />
    <path d="M100 40 C 100 30, 104 22, 110 16" fill="none" {...L} strokeWidth={4} />
    <path {...p(C.musgo)} d="M106 28 C 120 14, 140 16, 148 26 C 132 34, 118 34, 106 28 Z" {...L} strokeWidth={2.5} />
    <ellipse cx="78" cy="140" rx="8" ry="14" fill="#fff" opacity=".35" />
  </g>
);
const Gato: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.coironOscuro)} d="M148 168 C 186 160, 190 120, 170 104" fill="none" {...L} strokeWidth={12} stroke={C.calafate} />
    <path d="M148 168 C 186 160, 190 120, 170 104" fill="none" stroke={C.coironOscuro} strokeWidth="7" strokeLinecap="round" className="p" style={{ ['--c' as string]: C.coironOscuro, fill: 'none', stroke: 'var(--c)' }} />
    <path {...p(C.coironOscuro)} d="M56 176 C 46 130, 60 96, 100 96 C 140 96, 154 130, 144 176 Z" {...L} />
    <path {...p(C.coironOscuro)} d="M58 42 L 66 8 L 88 32 Z M142 42 L 134 8 L 112 32 Z" {...L} />
    <circle {...p(C.coironOscuro)} cx="100" cy="62" r="42" {...L} />
    <ellipse {...p(C.coironClaro)} cx="100" cy="150" rx="22" ry="22" {...L} strokeWidth={2.5} />
    <circle cx="84" cy="58" r="5.5" fill={C.calafate} /><circle cx="116" cy="58" r="5.5" fill={C.calafate} />
    <path d="M96 72 l 4 4 l 4 -4 Z" fill={C.notro} stroke={C.calafate} strokeWidth="1.5" />
    <path d="M60 74 h 22 M60 82 l 22 -4 M140 74 h -22 M140 82 l -22 -4" fill="none" {...L} strokeWidth={1.8} />
  </g>
);
const Cuna: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.coironOscuro)} d="M30 60 V 170 M170 60 V 170" {...L} strokeWidth={8} />
    <rect {...p(C.coironOscuro)} x="30" y="70" width="140" height="10" rx="4" {...L} />
    <rect {...p(C.coironOscuro)} x="30" y="138" width="140" height="12" rx="4" {...L} />
    {[52, 74, 96, 118, 140].map((xx) => <path key={xx} d={`M${xx + 4} 80 V 138`} {...L} strokeWidth={3} />)}
    <path {...p(C.cielo)} d="M40 138 C 60 112, 140 112, 160 138 Z" {...L} />
    <circle {...p(C.nieve)} cx="70" cy="124" r="12" {...L} strokeWidth={2.5} />
    <path d="M50 180 q 20 -12 40 0 M110 180 q 20 -12 40 0" fill="none" {...L} />
  </g>
);
const Pez: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(C.notro)} d="M150 100 L 190 70 L 186 100 L 190 130 Z" {...L} />
    <path {...p(C.coiron)} d="M20 100 C 40 50, 120 46, 156 100 C 120 154, 40 150, 20 100 Z" {...L} />
    <path {...p(C.notro)} d="M80 64 C 90 44, 110 44, 118 62 Z" {...L} strokeWidth={2.5} />
    <path d="M88 76 C 100 92, 100 108, 88 124 M108 78 C 118 92, 118 108, 108 122" fill="none" {...L} strokeWidth={2.5} />
    <circle cx="48" cy="94" r="6" fill={C.calafate} /><circle cx="50" cy="92" r="2" fill={C.nieve} />
  </g>
);
const Nuez: Fig = ({ x, y, s }) => (
  <g transform={pos(x, y, s)}>
    <path {...p(CAFE_CLARO)} d="M100 24 C 150 24, 176 70, 170 112 C 164 156, 134 182, 100 182 C 66 182, 36 156, 30 112 C 24 70, 50 24, 100 24 Z" {...L} />
    <path d="M100 26 V 180" fill="none" {...L} />
    <path d="M60 64 q 16 10 0 24 q -14 12 4 26 q 16 12 0 26 M140 64 q -16 10 0 24 q 14 12 -4 26 q -16 12 0 26" fill="none" {...L} strokeWidth={2.5} />
  </g>
);

// ---------- láminas completas ----------
function Lamina({ children, ancho = 200, alto = 200, gris, etiqueta }: { children: ReactNode; ancho?: number; alto?: number; gris?: boolean; etiqueta: string }) {
  return <svg viewBox={`0 0 ${ancho} ${alto}`} className={`dibujo ${gris ? 'gris' : ''}`} role="img" aria-label={etiqueta}>{children}</svg>;
}
const Suelo = ({ w = 400 }: { w?: number }) => <path {...p(C.musgo)} d={`M-4 220 C ${w * 0.3} 204, ${w * 0.7} 204, ${w + 4} 220 L ${w + 4} 264 L -4 264 Z`} {...L} />;

type Lam = (gris?: boolean) => ReactNode;

export const DIBUJOS: Record<string, Lam> = {

  oso: (g) => <Lamina gris={g} etiqueta="oso"><Oso /></Lamina>,
  uva: (g) => <Lamina gris={g} etiqueta="uva"><Uva /></Lamina>,
  elefante: (g) => <Lamina gris={g} etiqueta="elefante"><Elefante y={10} /></Lamina>,
  isla: (g) => <Lamina gris={g} etiqueta="isla"><Isla /></Lamina>,
  iglú: (g) => <Lamina gris={g} etiqueta="iglú"><Iglu /></Lamina>,
  sol: (g) => <Lamina gris={g} etiqueta="sol"><Sol /></Lamina>,
  sapo: (g) => <Lamina gris={g} etiqueta="sapo"><Sapo /></Lamina>,
  pato: (g) => <Lamina gris={g} etiqueta="pato"><Pato /></Lamina>,
  luna: (g) => <Lamina gris={g} etiqueta="luna"><Luna /></Lamina>,
  pera: (g) => <Lamina gris={g} etiqueta="pera"><Pera y={-4} /></Lamina>,
  gato: (g) => <Lamina gris={g} etiqueta="gato"><Gato /></Lamina>,
  cuna: (g) => <Lamina gris={g} etiqueta="cuna"><Cuna /></Lamina>,
  pez: (g) => <Lamina gris={g} etiqueta="pez"><Pez /></Lamina>,
  nuez: (g) => <Lamina gris={g} etiqueta="nuez"><Nuez /></Lamina>,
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
