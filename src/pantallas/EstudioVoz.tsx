import { useEffect, useState } from 'react';
import { CATALOGO, type ItemGrabacion, type TipoGrabacion } from '../logica/catalogo';
import { alCambiarGrabaciones, borrarGrabacion, estaGrabada, guardarGrabacion, sonar } from '../voz/audio';
import { cancelarGrabacion, empezarGrabacion, terminarGrabacion } from '../voz/grabar';

const GRUPOS: { tipo: TipoGrabacion; titulo: string; nota: string }[] = [
  { tipo: 'sonido', titulo: 'Sonidos (imprescindibles)', nota: 'Sin estas grabaciones, los juegos que las usan no aparecen. La voz del teléfono no sabe decir sonidos sueltos.' },
  { tipo: 'silaba', titulo: 'Sílabas (imprescindibles)', nota: 'Las usa El puente cuando las letras se juntan.' },
  { tipo: 'palabra', titulo: 'Palabras (opcional)', nota: 'Si no las grabas, se usa la voz del dispositivo.' },
  { tipo: 'frase', titulo: 'Frases y cuento (opcional)', nota: 'Léelas como si le leyeras un cuento.' },
  { tipo: 'instruccion', titulo: 'Lo que dice Mila (opcional)', nota: 'Con tu voz suena más cercano; si no, habla la voz del dispositivo.' },
];

// Estudio de voz: el papá graba cada sonido, sílaba, palabra e instrucción.
export function EstudioVoz({ ir }: { ir: (r: string) => void }) {
  const [, setV] = useState(0);
  const [soloFaltan, setSoloFaltan] = useState(false);
  const [grabando, setGrabando] = useState<string | null>(null);
  const [error, setError] = useState('');
  useEffect(() => alCambiarGrabaciones(() => setV((v) => v + 1)), []);
  useEffect(() => () => cancelarGrabacion(), []);

  const imp = CATALOGO.filter((i) => i.imprescindible);
  const faltanImp = imp.filter((i) => !estaGrabada(i.id)).length;

  const grabar = async (it: ItemGrabacion) => {
    setError('');
    if (grabando === it.id) {
      try {
        const g = await terminarGrabacion();
        setGrabando(null);
        if (g.fin - g.inicio < 0.15) { setError('No se escuchó nada. Acércate al micrófono e inténtalo otra vez.'); return; }
        await guardarGrabacion(it.id, g);
        await sonar([it.id], false); // se escucha de inmediato para revisarla
      } catch { setGrabando(null); setError('No se pudo guardar la grabación. Inténtalo otra vez.'); }
      return;
    }
    if (grabando) return;
    try {
      await empezarGrabacion();
      setGrabando(it.id);
    } catch {
      setError('No tengo permiso para usar el micrófono. Toca el candado o el ícono junto a la dirección (arriba) y permite el micrófono.');
    }
  };

  return (
    <main className="pagina-adultos estudio">
      <header>
        <h1>Estudio de voz</h1>
        <button type="button" className="boton-texto" onClick={() => ir('adultos')}>Volver</button>
      </header>

      <section className="consejos">
        <p className={faltanImp ? 'alerta' : 'ok'}>
          {faltanImp ? `Faltan ${faltanImp} de ${imp.length} grabaciones imprescindibles.` : `✅ Están las ${imp.length} grabaciones imprescindibles.`}
        </p>
        <h2>Cómo grabar</h2>
        <ul>
          <li>En un lugar silencioso, con el teléfono a un palmo de tu boca.</li>
          <li>Toca <b>● Grabar</b>, di el sonido y toca <b>■ Listo</b>. Se escucha de inmediato; si no te gusta, graba de nuevo.</li>
          <li><b>Sonidos que se alargan</b> (m, l, s, n, f y las vocales): unos 2 segundos, parejo, sin vocal al final: «mmmmm», no «me».</li>
          <li><b>Sonidos breves</b> (p, t, d, c, b): cortísimos y sin agregar una «e»: «p», no «pe».</li>
          <li>Nunca digas el nombre de la letra («eme», «ele»): la app enseña el sonido.</li>
        </ul>
        <label className="casilla"><input type="checkbox" checked={soloFaltan} onChange={(e) => setSoloFaltan(e.target.checked)} /> Mostrar solo lo que falta</label>
        {error && <p className="alerta" role="alert">{error}</p>}
      </section>

      {GRUPOS.map((g) => {
        const items = CATALOGO.filter((i) => i.tipo === g.tipo && (!soloFaltan || !estaGrabada(i.id)));
        const total = CATALOGO.filter((i) => i.tipo === g.tipo);
        if (!items.length && soloFaltan) return null;
        return (
          <section key={g.tipo}>
            <h2>{g.titulo} <span className="cuenta">{total.filter((i) => estaGrabada(i.id)).length}/{total.length}</span></h2>
            <p className="nota">{g.nota}</p>
            <ul className="lista-grabar">
              {items.map((it) => {
                const ok = estaGrabada(it.id);
                return (
                  <li key={it.id} className={ok ? 'grabada' : 'falta'}>
                    <div className="texto-grabar">
                      <span className={`dice ${it.tipo === 'sonido' || it.tipo === 'silaba' ? 'grande' : ''}`} lang="es-CL">{it.texto}</span>
                      {it.guia && <span className="guia">{it.guia}</span>}
                    </div>
                    <span className="estado-grabar">{ok ? '✓ Grabada' : 'Falta'}</span>
                    <div className="acciones">
                      <button type="button" className={`boton-texto ${grabando === it.id ? 'grabando' : ''}`} onClick={() => void grabar(it)} disabled={!!grabando && grabando !== it.id}>
                        {grabando === it.id ? '■ Listo' : '● Grabar'}
                      </button>
                      <button type="button" className="boton-texto" disabled={!ok && !(it.tipo !== 'sonido' && it.tipo !== 'silaba')} onClick={() => void sonar([it.id], false)}>▶ Escuchar</button>
                      {ok && <button type="button" className="boton-texto discreto" onClick={() => { if (confirm('¿Borrar esta grabación?')) void borrarGrabacion(it.id); }}>Borrar</button>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
