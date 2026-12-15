import { Escena } from '../arte/Escena';
import { IconoJugar, IconoOir } from '../arte/Iconos';
import { Boton } from '../componentes/Boton';
import { BotonAdultos } from '../componentes/PuertaAdultos';
import { usarVertical } from '../componentes/usarVertical';
import { decir, repetir } from '../voz/voz';

// Pantalla de inicio: la isla en gris, Mila en color y un solo botón grande.
export function Inicio({ ir }: { ir: (r: string) => void }) {
  const vertical = usarVertical();
  return (
    <main className="pantalla">
      <Escena pintadas={new Set()} vertical={vertical} />
      <Boton etiqueta="Escuchar otra vez" className="pos-oir" onClick={() => repetir()}><IconoOir /></Boton>
      <BotonAdultos alEntrar={() => ir('adultos')} />
      <Boton etiqueta="Jugar" tipo="principal" className="pos-principal" onClick={() => { void decir(''); ir('pintar'); }}>
        <IconoJugar />
      </Boton>
    </main>
  );
}
