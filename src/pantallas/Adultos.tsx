import { useEffect, useState } from 'react';
import { mejorVoz, vocesEnEspanol, decir } from '../voz/voz';
import { CATALOGO } from '../logica/catalogo';
import { LECCIONES } from '../logica/lecciones';
import { MUNDOS } from '../logica/progresion';
import { dia, type FichaUnidad } from '../logica/adaptacion';
import { estadoDe, mundoActual, UNIDADES } from '../logica/planificador';
import { estaGrabada, alCambiarGrabaciones } from '../voz/audio';
import { usarProgreso, cambiarProgreso, reiniciarProgreso, type Progreso } from '../datos/progreso';
import { usables } from './Leccion';

const NOMBRE_LECCION: Record<string, string> = {
  '1-1': 'Oído: el primer sonido', '1-2': 'Oído: rimas', '1-3': 'Oído: todo junto',
  '2-1': 'Vocales a y o', '2-2': 'Vocales e e i', '2-3': 'Vocal u y repaso',
  '3-1': 'La m', '3-2': 'La l', '3-3': 'Sílabas y palabras', '3-4': 'Frases', '3-5': 'El cuento y el nombre de Mila',
};

const NOMBRE_UNIDAD: Record<string, string> = {
  'oido:inicio': 'Oír el primer sonido', 'oido:rima': 'Rimas', 'oido:silabas': 'Contar sílabas',
};
const ESTADO: Record<FichaUnidad['estado'], string> = {
  dominada: '✅ dominado', practica: '🌱 en práctica', fragil: '🔁 frágil (se le olvidó un poco; se repasa)', nueva: '➖ aún no practicado',
};

/** Texto simple de una unidad. */
function resumen(f: FichaUnidad | undefined): string {
  if (!f) return ESTADO.nueva;
  let t = ESTADO[f.estado];
  if (f.de10) t += ` · ${f.aciertos10} de ${f.de10} a la primera`;
  const conf = Object.entries(f.confusiones).filter(([c]) => c !== 'x' && !/^\d+$/.test(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c);
  if (conf.length) t += ` · a veces lo confunde con «${conf.slice(0, 2).join('», «')}»`;
  return t;
}

/** Sugerencia de la semana, en una frase. */
function sugerencia(p: Progreso): string {
  const e = estadoDe(p);
  const m = mundoActual(p);
  const hace7 = Date.now() - 7 * 86_400_000;
  const dias = new Set(p.intentos.filter((i) => i.fecha >= hace7).map((i) => dia(i.fecha))).size;
  const fragiles = [...e.values()].filter((f) => f.estado === 'fragil').map((f) => NOMBRE_UNIDAD[f.unidad] ?? `«${f.unidad}»`);
  const ritmo = dias >= 4 ? `Jugó ${dias} días esta semana: muy buen ritmo.` : `Jugó ${dias} ${dias === 1 ? 'día' : 'días'} esta semana; lo ideal son 4 o 5 ratitos cortos.`;
  if (fragiles.length) return `${ritmo} Esta semana conviene repasar ${fragiles.join(', ')}: la app ya lo está mezclando en sus lecciones; en casa, jueguen a buscar ese sonido en palabras.`;
  const foco: Record<number, string> = {
    1: 'Esta semana, jueguen a las rimas y a aplaudir los pedacitos de las palabras (sin letras todavía).',
    2: 'Esta semana, busquen vocales en carteles y cuentos: «¿dónde está la que suena /a/?» (por su sonido, no su nombre).',
    3: 'Esta semana, cuando lean juntos, déjenla leer las palabras con m y l (mamá, ala, loma, lima) y ustedes el resto.',
  };
  return `${ritmo} ${foco[m] ?? ''}`;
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
        {p.diagnostico ? (
          <p>Va en el <b>mundo {mundoActual(p)}: {MUNDOS.find((x) => x.id === mundoActual(p))?.nombre}</b>.
            {' '}{p.diagnostico.automatico ? 'Empezó directo en el mundo 3 (ya venía jugando).' : `El juego inicial la ubicó en el mundo ${p.diagnostico.inicio}.`}</p>
        ) : <p>Aún no hace el juego inicial (se hace solo la primera vez que toca «Jugar»).</p>}
        <p>Lecciones terminadas: {p.leccionesCompletadas}{p.fiestaMila ? '. ¡Ya leyó el nombre de Mila!' : '.'}</p>
        <p className="sugerencia"><b>Sugerencia de la semana:</b> {sugerencia(p)}</p>
        <ul className="resumen-sonidos">
          {UNIDADES.map((u) => {
            const f = estadoDe(p).get(u);
            return <li key={u}><b lang="es-CL">{NOMBRE_UNIDAD[u] ?? u}</b>: {resumen(f)}</li>;
          })}
        </ul>
        <p className="nota">Esto no es una nota. «Dominado» = 9 de 10 a la primera en al menos 2 días distintos. Lo dominado se repasa al día siguiente, a los 3, 7 y 14 días.</p>
        <button type="button" className="boton-texto discreto" onClick={() => { if (confirm('¿Repetir el juego inicial? La próxima vez que toque «Jugar» lo hará de nuevo (unos 3 minutos). El progreso se mantiene.')) void cambiarProgreso((q) => ({ ...q, diagnostico: undefined })); }}>Repetir el juego inicial</button>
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
