import type { ReactNode } from 'react';
import { IconoCasa, IconoOir } from '../arte/Iconos';
import { Boton } from './Boton';
import { repetirUltimo } from '../voz/audio';

// Marco común de todos los juegos: oreja arriba a la izquierda (siempre igual),
// casa arriba a la derecha y el avance de la lección como piedritas.
export function Juego({ children, avance, total, alSalir, className = '' }: {
  children: ReactNode; avance?: number; total?: number; alSalir: () => void; className?: string;
}) {
  return (
    <main className={`juego ${className}`}>
      <Boton etiqueta="Escuchar otra vez" className="pos-oir" onClick={() => void repetirUltimo()}><IconoOir /></Boton>
      <Boton etiqueta="Volver al inicio" className="pos-salir" onClick={alSalir}><IconoCasa /></Boton>
      {total !== undefined && avance !== undefined && (
        <div className="piedras" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => <span key={i} className={i < avance ? 'hecha' : i === avance ? 'actual' : ''} />)}
        </div>
      )}
      <div className="zona">{children}</div>
    </main>
  );
}
