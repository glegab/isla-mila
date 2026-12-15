import { useEffect, useState } from 'react';
import { mejorVoz, vocesEnEspanol, decir } from '../voz/voz';

interface EventoInstalar extends Event { prompt: () => Promise<void> }
let eventoInstalar: EventoInstalar | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); eventoInstalar = e as EventoInstalar; });
}

// Zona de adultos (versión fase 1): estado técnico en lenguaje simple + muestra de arte.
export function Adultos({ ir }: { ir: (r: string) => void }) {
  const [persistente, setPersistente] = useState<boolean | null>(null);
  const [sinConexion, setSinConexion] = useState(false);
  const [voces, setVoces] = useState<string[]>([]);
  const instalada = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersistente);
    navigator.serviceWorker?.getRegistration().then((r) => setSinConexion(!!r?.active));
    const leer = () => setVoces(vocesEnEspanol().map((v) => `${v.name} (${v.lang})`));
    leer();
    const t = setTimeout(leer, 800);
    return () => clearTimeout(t);
  }, []);

  const voz = mejorVoz();
  return (
    <main className="pagina-adultos">
      <header>
        <h1>Zona de adultos</h1>
        <button type="button" className="boton-texto" onClick={() => ir('')}>Volver al juego</button>
      </header>

      <section>
        <h2>Revisión de la fase 1</h2>
        <p>Mira la muestra de arte y dime si te gusta antes de que construya los juegos.</p>
        <button type="button" className="boton-texto" onClick={() => ir('muestra')}>Ver muestra de arte</button>
      </section>

      <section>
        <h2>Estado de este dispositivo</h2>
        <ul className="estado">
          <li>{instalada ? '✅ Abierta como app instalada.' : '➖ Abierta en el navegador. Para instalarla, usa el botón de abajo o el menú ⋮ de Chrome → «Instalar app» (o «Agregar a pantalla principal»).'}</li>
          <li>{sinConexion ? '✅ Lista para funcionar sin internet.' : '⏳ Preparando el modo sin internet… vuelve a abrirla en un momento.'}</li>
          <li>{persistente ? '✅ El progreso queda guardado de forma permanente.' : '➖ El navegador aún no garantiza guardar el progreso para siempre (se pide al instalarla).'}</li>
          <li>{voz ? `✅ Voz de respaldo: ${voz.name} (${voz.lang}).` : '⚠️ No encontré una voz en español. En Android: Ajustes → Idioma → Salida de texto a voz → instalar español.'}</li>
        </ul>
        <div className="fila">
          {!instalada && (
            <button type="button" className="boton-texto" onClick={async () => {
              if (eventoInstalar) { await eventoInstalar.prompt(); eventoInstalar = null; }
              else alert('Abre el menú ⋮ de Chrome (arriba a la derecha) y elige «Instalar app» o «Agregar a pantalla principal».');
              navigator.storage?.persist?.().then(setPersistente);
            }}>Instalar en este dispositivo</button>
          )}
          <button type="button" className="boton-texto" onClick={() => decir('Hola, soy Mila. Así suena la voz de respaldo.')}>Probar la voz</button>
        </div>
        {voces.length > 1 && <details><summary>Voces en español disponibles ({voces.length})</summary><ul>{voces.map((v) => <li key={v}>{v}</li>)}</ul></details>}
      </section>

      <section className="aviso">
        <h2>Importante</h2>
        <p>Esta app acompaña, no reemplaza al colegio ni diagnostica. Si tras varias semanas de práctica hay dificultad persistente, conviene conversarlo con la educadora o un especialista.</p>
      </section>
      <p className="version">Versión {__VERSION__}</p>
    </main>
  );
}
