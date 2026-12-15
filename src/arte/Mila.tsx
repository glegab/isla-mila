import { C } from './paleta';

/** Contorno lanudo: una elipse con bordes de "lana" (pequeños arcos hacia afuera). */
export function lanuda(cx: number, cy: number, rx: number, ry: number, n: number): string {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    const am = ((i + 0.5) / n) * Math.PI * 2;
    const k = 1.18; // cuánto se abomba cada mechón
    d += ` Q${(cx + rx * k * Math.cos(am)).toFixed(1)} ${(cy + ry * k * Math.sin(am)).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    void x1; void y1;
  }
  return d + ' Z';
}

const CUERPO = lanuda(88, 124, 50, 32, 14);
const COLA = lanuda(38, 110, 11, 11, 6);
const PECHERA = lanuda(136, 112, 15, 13, 7);
const COPETE = lanuda(132, 31, 13, 7, 6);

// Mila: chulenga (cría de guanaco) original. Cabeza y ojos grandes, lana esponjosa.
// viewBox 0 0 200 220. 'gris' = solo línea. 'feliz' = ojos cerrados de alegría.
export function Mila({ gris = false, feliz = false, className = '', ancho, alto }: {
  gris?: boolean; feliz?: boolean; className?: string; ancho?: number; alto?: number;
}) {
  const l = { stroke: C.calafate, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const c = (color: string) => ({ className: 'p', style: { ['--c' as string]: color } });
  return (
    <svg viewBox="0 0 200 220" width={ancho} height={alto} className={`mila ${gris ? 'gris' : ''} ${className}`} role="img" aria-label="Mila">
      {/* patas de atrás */}
      <rect {...c(C.coironOscuro)} x="56" y="136" width="15" height="62" rx="7.5" {...l} />
      <rect {...c(C.coironOscuro)} x="106" y="136" width="15" height="62" rx="7.5" {...l} />
      <path {...c(C.coironOscuro)} d={COLA} {...l} />
      <path {...c(C.coiron)} d={CUERPO} {...l} />
      <path {...c(C.coironClaro)} d="M60 140 C 76 152, 104 152, 120 140 C 104 146, 78 146, 60 140 Z" strokeWidth={0} />
      {/* patas de adelante */}
      <rect {...c(C.coiron)} x="72" y="140" width="15" height="62" rx="7.5" {...l} />
      <rect {...c(C.coiron)} x="122" y="136" width="15" height="64" rx="7.5" {...l} />
      {/* cuello */}
      <path {...c(C.coiron)} d="M112 120 C 114 98, 120 86, 124 70 L 154 74 C 152 88, 148 104, 146 124 Z" {...l} />
      <path {...c(C.coironClaro)} d={PECHERA} {...l} strokeWidth={2.5} />
      {/* orejas */}
      <path {...c(C.coironOscuro)} d="M120 40 C 106 28, 104 8, 112 0 C 124 8, 132 22, 132 38 Z" {...l} />
      <path {...c(C.coiron)} d="M150 36 C 148 20, 154 6, 164 2 C 170 14, 166 28, 160 40 Z" {...l} />
      {/* cabeza */}
      <ellipse {...c(C.coiron)} cx="140" cy="54" rx="30" ry="25" {...l} />
      <path {...c(C.coironClaro)} d={COPETE} {...l} strokeWidth={2.5} />
      {/* hocico */}
      <ellipse {...c(C.coironClaro)} cx="163" cy="65" rx="14" ry="11" {...l} />
      <ellipse cx="170" cy="61" rx="1.8" ry="2.6" fill={C.calafate} />
      <path d="M156 71 q 6 4 12 0" fill="none" {...l} strokeWidth={2.5} />
      {/* ojo */}
      {feliz ? (
        <path d="M139 50 q 7 -8 14 0" fill="none" {...l} strokeWidth={3.5} />
      ) : (
        <>
          <circle cx="146" cy="50" r="8" fill={C.calafate} />
          <circle cx="149" cy="46.8" r="2.8" fill={C.nieve} />
        </>
      )}
      <circle cx="150" cy="66" r="6" fill={C.notro} opacity={gris ? 0 : 0.3} />
      {/* pezuñas */}
      {[[56, 192], [72, 196], [106, 192], [122, 194]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="15" height="8" rx="3.5" fill={C.calafate} />
      ))}
    </svg>
  );
}
