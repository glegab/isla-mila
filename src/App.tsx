import { useCallback, useEffect, useState } from 'react';
import { Inicio } from './pantallas/Inicio';
import { Leccion } from './pantallas/Leccion';
import { Dormir } from './pantallas/Dormir';
import { Adultos } from './pantallas/Adultos';
import { Muestra } from './pantallas/Muestra';
import { EstudioVoz } from './pantallas/EstudioVoz';
import { Diagnostico } from './pantallas/Diagnostico';
import { detener } from './voz/audio';

// Navegación con '#' en la dirección: funciona en GitHub Pages y sin conexión.
const leer = () => location.hash.replace(/^#\/?/, '');

export function App() {
  const [ruta, setRuta] = useState(leer);
  useEffect(() => {
    const f = () => { detener(); setRuta(leer()); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const ir = useCallback((r: string) => { location.hash = '/' + r; }, []);
  const [base, arg] = ruta.split('/');
  switch (base) {
    case 'leccion': return <Leccion key={arg} id={arg} ir={ir} />;
    case 'dormir': return <Dormir ir={ir} recien />;
    case 'durmiendo': return <Dormir ir={ir} recien={false} />;
    case 'adultos': return <Adultos ir={ir} />;
    case 'muestra': return <Muestra ir={ir} />;
    case 'diagnostico': return <Diagnostico ir={ir} />;
    case 'estudio': return <EstudioVoz ir={ir} />;
    default: return <Inicio ir={ir} />;
  }
}
