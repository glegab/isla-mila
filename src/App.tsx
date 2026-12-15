import { useEffect, useState } from 'react';
import { Inicio } from './pantallas/Inicio';
import { Pintar } from './pantallas/Pintar';
import { Adultos } from './pantallas/Adultos';
import { Muestra } from './pantallas/Muestra';

// Navegación con '#' en la dirección: funciona en GitHub Pages y sin conexión.
const leer = () => location.hash.replace(/^#\/?/, '');

export function App() {
  const [ruta, setRuta] = useState(leer);
  useEffect(() => {
    const f = () => setRuta(leer());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const ir = (r: string) => { location.hash = '/' + r; };
  switch (ruta) {
    case 'pintar': return <Pintar ir={ir} />;
    case 'adultos': return <Adultos ir={ir} />;
    case 'muestra': return <Muestra ir={ir} />;
    default: return <Inicio ir={ir} />;
  }
}
