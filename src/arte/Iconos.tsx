import { C } from './paleta';

const base = { fill: 'none', stroke: C.calafate, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const IconoJugar = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 16 L 48 32 L 24 48 Z" {...base} fill={C.calafate} /></svg>
);
export const IconoOir = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M12 26 h 10 l 12 -10 v 32 l -12 -10 h -10 Z" {...base} fill={C.calafate} strokeWidth={5} />
    <path d="M42 24 c 4 4 4 12 0 16 M48 18 c 8 8 8 20 0 28" {...base} strokeWidth={5} />
  </svg>
);
export const IconoCasa = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 30 L 32 14 L 52 30 M18 26 v 24 h 28 v -24" {...base} /><path d="M28 50 v -12 h 8 v 12" {...base} strokeWidth={5} /></svg>
);
export const IconoPincel = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M44 10 l 10 10 l -20 20 l -10 -10 Z" {...base} strokeWidth={5} fill={C.coiron} />
    <path d="M24 30 l 10 10 c -2 8 -10 14 -22 14 c 0 -12 4 -22 12 -24 Z" {...base} strokeWidth={5} fill={C.notro} />
  </svg>
);
export const IconoSiguiente = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 32 h 34 M36 18 l 14 14 l -14 14" {...base} /></svg>
);
export const IconoCandado = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="28" width="32" height="24" rx="5" {...base} strokeWidth={5} /><path d="M22 28 v -6 a 10 10 0 0 1 20 0 v 6" {...base} strokeWidth={5} /></svg>
);
