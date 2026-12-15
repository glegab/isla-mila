import { useEffect, useState } from 'react';
import { mejorVoz, vocesEnEspanol, decir } from '../voz/voz';
import { CATALOGO } from '../logica/catalogo';
import { LECCIONES } from '../logica/lecciones';
import { estaGrabada, alCambiarGrabaciones } from '../voz/audio';
import { usarProgreso, cambiarProgreso, reiniciarProgreso, type Intento } from '../datos/progreso';
import { usables } from './Leccion';

const NOMBRE_LECCION: Record<string, string> = {
  '3-1': 'La m', '3-2': 'La l', '3-3': 'Sílabas y palabras', '3-4': 'Frases', '3-5': 'El cuento y el nombre de Mila',
};

/** Resumen simple de un sonido a partir de sus últimos intentos. */
function resumen(intentos: Intento[], u: string): string {
  const xs = intentos.filter((i) => i.unidad === u && (i.actividad === 'pesca')).slice(-10);
  if (!xs.length) return 'aún no practicado';
  const bien = xs.filter((i) => i.primerIntento).length;
  const conf = xs.filter((i) => i.confusion).map((i) => i.confusion);
  const txt = bien >= 9 ? 'lo reconoce muy bien' : bien >= 6 ? 'lo va reconociendo' : 'en práctica';
  return `${txt} (${bien} de ${xs.length} a la primera)` + (conf.length ? `; a veces lo confunde con «${[...new Set(conf)].join('», «')}»` : '');
}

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
  const [, setV] = useState(0);
  const [p] = usarProgreso();
  useEffect(() => alCambiarGrabaciones(() => setV((v) => v + 1)), []);
  const imp = CATALOGO.filter((i) => i.imprescindible);
  const faltanImp = imp.filter((i) => !estaGrabada(i.id)).length;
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
        <h2>Estudio de voz</h2>
        <p className={faltanImp ? 'alerta' : 'ok'}>
          {faltanImp
            ? `Faltan ${faltanImp} de ${imp.length} grabaciones imprescindibles (sonidos y sílabas). Mientras falten, los juegos que las usan no aparecen.`
            : '✅ Están todas las grabaciones imprescindibles.'}
        </p>
        <button type="button" className="boton-texto" onClick={() => ir('estudio')}>Abrir el Estudio de voz</button>
      </section>

      <section>
        <h2>Cómo va</h2>
        <p>Lecciones terminadas: {p.leccionesHechas.length} de {LECCIONES.length}{p.fiestaMila ? '. ¡Ya leyó el nombre de Mila!' : '.'}</p>
        <ul className="resumen-sonidos">
          {['m', 'l', 'a', 'e', 'i', 'o', 'u'].map((u) => <li key={u}><b lang="es-CL">{u}</b>: {resumen(p.intentos, u)}</li>)}
        </ul>
        <p className="nota">Esto no es una nota: solo muestra qué sonidos están firmes y cuáles conviene practicar.</p>
      </section>

      <section>
        <h2>Ir directo a una lección</h2>
        <div className="fila izquierda">
          {LECCIONES.map((l) => {
            const n = usables(l.actividades).length;
            return (
              <button key={l.id} type="button" className="boton-texto" onClick={() => ir('leccion/' + l.id)}>
                {NOMBRE_LECCION[l.id] ?? l.id} <small>({n} de {l.actividades.length} juegos)</small>
              </button>
            );
          })}
        </div>
        <div className="fila izquierda">
          <button type="button" className="boton-texto" onClick={() => void cambiarProgreso((q) => ({ ...q, sesion: undefined }))}>Despertar a Mila (permitir otra sesión ahora)</button>
          <button type="button" className="boton-texto discreto" onClick={() => { if (confirm('¿Borrar todo el progreso? Las grabaciones se mantienen.')) void reiniciarProgreso(); }}>Reiniciar progreso</button>
          <button type="button" className="boton-texto discreto" onClick={() => ir('muestra')}>Muestra de arte</button>
        </div>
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
