import type { ReactNode } from 'react';

export function Boton({ onClick, etiqueta, children, tipo = 'normal', className = '', deshabilitado = false }: {
  onClick?: () => void; etiqueta: string; children: ReactNode; tipo?: 'normal' | 'principal' | 'discreto'; className?: string; deshabilitado?: boolean;
}) {
  return (
    <button type="button" className={`boton boton-${tipo} ${className}`} aria-label={etiqueta} onClick={onClick} disabled={deshabilitado}>
      {children}
    </button>
  );
}
