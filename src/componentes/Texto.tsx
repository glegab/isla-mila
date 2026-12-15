import { analizar } from '../logica/grafemas';

export interface Segmento { texto: string; unidad?: string; palabra: number }

/** Separa un texto en grafemas (para iluminarlos mientras suenan) conservando mayúsculas y signos. */
export function segmentar(texto: string): Segmento[] {
  const out: Segmento[] = [];
  let palabra = -1;
  for (const tok of texto.match(/\p{L}+|[^\p{L}]+/gu) ?? []) {
    if (!/\p{L}/u.test(tok)) { out.push({ texto: tok, palabra: -1 }); continue; }
    palabra++;
    let i = 0;
    for (const g of analizar(tok)) {
      out.push({ texto: tok.slice(i, i + g.texto.length), unidad: g.unidad, palabra });
      i += g.texto.length;
    }
  }
  return out;
}

/** Texto para leer: grande, oscuro, sin adornos. 'marca' ilumina un grafema; 'marcaPalabra' una palabra. */
export function TextoLeible({ texto, marca = -1, marcaPalabra = -1, tam = 'palabra', onClick }: {
  texto: string; marca?: number; marcaPalabra?: number; tam?: 'palabra' | 'frase' | 'libro'; onClick?: () => void;
}) {
  const segs = segmentar(texto);
  return (
    <p className={`leible leible-${tam}`} onClick={onClick} lang="es-CL">
      {segs.map((s, i) => (
        <span key={i} className={(i === marca || (s.palabra >= 0 && s.palabra === marcaPalabra)) ? 'marca' : ''}>{s.texto}</span>
      ))}
    </p>
  );
}
