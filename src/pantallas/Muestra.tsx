import { useState } from 'react';
import { Escena, PARTES, type Parte } from '../arte/Escena';
import { Mila } from '../arte/Mila';
import { IconoJugar, IconoOir, IconoSiguiente } from '../arte/Iconos';
import { C } from '../arte/paleta';
import { Boton } from '../componentes/Boton';
import { DIBUJOS } from '../arte/Dibujos';

// Muestra de arte para aprobación: cada elemento en gris (sin color) y en color.
export function Muestra({ ir }: { ir: (r: string) => void }) {
  const todas = new Set<Parte>(PARTES);
  const [demo, setDemo] = useState<Set<Parte>>(new Set());
  return (
    <main className="pagina-adultos muestra">
      <header>
        <h1>Muestra de arte</h1>
        <button type="button" className="boton-texto" onClick={() => ir('adultos')}>Volver</button>
      </header>

      <section>
        <h2>1. Mila, la chulenga</h2>
        <div className="par">
          <figure><Mila gris /><figcaption>En gris</figcaption></figure>
          <figure><Mila /><figcaption>En color</figcaption></figure>
          <figure><Mila feliz /><figcaption>Contenta</figcaption></figure>
        </div>
      </section>

      <section>
        <h2>2. Una letra</h2>
        <p>Grande, oscura, sobre fondo liso, sin caras ni adornos. Fuente Andika: «a» y «g» de un piso; l, I, b, d, p, q bien distintas.</p>
        <div className="par">
          <figure><div className="ficha-letra gris">m</div><figcaption>En gris (aún no aprendida)</figcaption></figure>
          <figure><div className="ficha-letra">m</div><figcaption>En color (ficha para jugar)</figcaption></figure>
          <figure><div className="ficha-letra ancha">M m</div><figcaption>Mayúscula y minúscula</figcaption></figure>
        </div>
        <p className="especimen">a g l I b d p q ñ</p>
        <p className="especimen chica">Mi mamá ama a Mila.</p>
      </section>

      <section>
        <h2>3. Botones (88 a 120 px, siempre separados)</h2>
        <div className="par">
          <figure><Boton etiqueta="Jugar" tipo="principal" deshabilitado><IconoJugar /></Boton><figcaption>Jugar, en gris (inactivo)</figcaption></figure>
          <figure><Boton etiqueta="Jugar" tipo="principal"><IconoJugar /></Boton><figcaption>Jugar, en color</figcaption></figure>
          <figure><Boton etiqueta="Escuchar otra vez"><IconoOir /></Boton><figcaption>Repetir audio (siempre arriba a la izquierda)</figcaption></figure>
          <figure><Boton etiqueta="Siguiente"><IconoSiguiente /></Boton><figcaption>Seguir</figcaption></figure>
        </div>
      </section>

      <section>
        <h2>4. La isla: en gris y en color</h2>
        <div className="escenas">
          <figure><div className="marco"><Escena pintadas={new Set()} conMila={false} /></div><figcaption>En gris: así empieza</figcaption></figure>
          <figure><div className="marco"><Escena pintadas={todas} /></div><figcaption>En color: lo que se gana leyendo</figcaption></figure>
        </div>
        <p>Pruébalo: cada toque pinta una parte, como pasará al leer una palabra.</p>
        <div className="marco grande" onClick={() => { const s = PARTES.find((p) => !demo.has(p)); setDemo(s ? new Set(demo).add(s) : new Set()); }}>
          <Escena pintadas={demo} />
        </div>
      </section>

      <section>
        <h2>5. Dibujos del mundo 3</h2>
        <p>Aparecen en gris mientras lee y se pintan cuando acierta.</p>
        <div className="galeria">
          {Object.entries(DIBUJOS).map(([k, f]) => (
            <figure key={k}><div className="marco-dibujo">{f(false)}</div><figcaption>{k}</figcaption></figure>
          ))}
        </div>
      </section>

      <section>
        <h2>Paleta</h2>
        <div className="paleta">
          {(['nieve', 'calafate', 'lago', 'cielo', 'coiron', 'notro', 'musgo'] as const).map((k) => (
            <div key={k}><span style={{ background: C[k] }} />{k === 'coiron' ? 'coirón' : k}</div>
          ))}
        </div>
      </section>
    </main>
  );
}
