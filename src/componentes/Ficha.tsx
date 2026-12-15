import type { CSSProperties } from 'react';

/** Ficha con una letra o sílaba: fondo liso, letra oscura y enorme. */
export function Ficha({ texto, onClick, className = '', estilo, etiqueta, deshabilitada }: {
  texto: string; onClick?: () => void; className?: string; estilo?: CSSProperties; etiqueta?: string; deshabilitada?: boolean;
}) {
  return (
    <button type="button" className={`ficha ${texto.length > 1 ? 'ficha-larga' : ''} ${className}`} style={estilo}
      onClick={onClick} aria-label={etiqueta ?? texto} disabled={deshabilitada} lang="es-CL">
      {texto}
    </button>
  );
}
