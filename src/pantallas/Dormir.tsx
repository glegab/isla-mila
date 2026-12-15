import { useEffect } from 'react';
import { Escena } from '../arte/Escena';
import { Boton } from '../componentes/Boton';
import { IconoCasa, IconoOir } from '../arte/Iconos';
import { usarVertical } from '../componentes/usarVertical';
import { usarProgreso, cambiarProgreso } from '../datos/progreso';
import { contenidoDe } from '../logica/lecciones';
import { mundoActual } from '../logica/planificador';
import { idInstruccion as I } from '../logica/catalogo';
import { repetirUltimo, sonar } from '../voz/audio';
import { decir } from '../voz/voz';

// Fin de la sesión: Mila se va a dormir, sin insistir en seguir,
// y queda una misión para hacer con un adulto, sin pantalla.
export function Dormir({ ir, recien }: { ir: (r: string) => void; recien: boolean }) {
  const vertical = usarVertical();
  const [p] = usarProgreso();
  const misiones = contenidoDe(mundoActual(p)).misiones;
  const mision = misiones[p.misionIndice % misiones.length];

  useEffect(() => {
    void (async () => {
      await sonar([I(recien ? 'dormir' : 'durmiendo')]);
      await decir('Misión con tu adulto: ' + mision);
    })();
    return () => {
      // la próxima vez, otra misión
      if (recien) void cambiarProgreso((q) => ({ ...q, misionIndice: q.misionIndice + 1 }));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="pantalla noche">
      <Escena pintadas={new Set(p.pintadas)} vertical={vertical} milaDormida />
      <div className="velo-noche" aria-hidden="true" />
      <Boton etiqueta="Escuchar otra vez" className="pos-oir" onClick={() => { void repetirUltimo(); void decir('Misión con tu adulto: ' + mision); }}><IconoOir /></Boton>
      <section className="mision" aria-label="Misión con mi adulto">
        <h2>Misión con mi adulto</h2>
        <p>{mision}</p>
      </section>
      <Boton etiqueta="Volver al inicio" className="pos-casa" onClick={() => ir('')}><IconoCasa /></Boton>
    </main>
  );
}
