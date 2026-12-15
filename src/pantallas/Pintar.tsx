import { useEffect, useState } from 'react';
import { Escena, NOMBRE_PARTE, PARTES, type Parte } from '../arte/Escena';
import { IconoCasa, IconoOir, IconoPincel } from '../arte/Iconos';
import { Boton } from '../componentes/Boton';
import { usarVertical } from '../componentes/usarVertical';
import { decir, repetir } from '../voz/voz';

// Fase 1: demostración de la idea central. Cada toque al pincel devuelve el
// color a una parte de la isla. En la fase 2, el color se gana leyendo.
export function Pintar({ ir }: { ir: (r: string) => void }) {
  const vertical = usarVertical();
  const [pintadas, setPintadas] = useState<Set<Parte>>(new Set());
  const [ocupado, setOcupado] = useState(false);
  const [fiesta, setFiesta] = useState(false);

  useEffect(() => {
    void decir('Hola, soy Mila. El viento se llevó las letras y mi isla perdió su color. Toca el pincel para pintarla conmigo.');
  }, []);

  const pintar = async () => {
    const siguiente = PARTES.find((p) => !pintadas.has(p));
    if (!siguiente || ocupado) return;
    setOcupado(true);
    const nuevas = new Set(pintadas).add(siguiente);
    setPintadas(nuevas);
    if (nuevas.size === PARTES.length) {
      setFiesta(true);
      await decir(`¡Pintamos ${NOMBRE_PARTE[siguiente]}! La isla volvió a tener color. Muy pronto vamos a leer juntas.`);
    } else {
      await decir(`¡${NOMBRE_PARTE[siguiente]}!`);
    }
    setOcupado(false);
  };

  const terminado = pintadas.size === PARTES.length;
  return (
    <main className="pantalla">
      <Escena pintadas={pintadas} vertical={vertical} milaFeliz={fiesta} milaSalta={fiesta} />
      <Boton etiqueta="Escuchar otra vez" className="pos-oir" onClick={() => repetir()}><IconoOir /></Boton>
      <Boton etiqueta="Volver al inicio" className="pos-casa" onClick={() => ir('')}><IconoCasa /></Boton>
      {!terminado && (
        <Boton etiqueta="Pintar" tipo="principal" className="pos-principal" onClick={pintar} deshabilitado={ocupado}>
          <IconoPincel />
        </Boton>
      )}
    </main>
  );
}
