# Isla Mila: instrucciones para Claude

App web progresiva (PWA) en español de Chile para que una niña de 5–6 años aprenda a leer jugando. El usuario es su papá: **no programa** y no conoce Git ni la terminal. Toma tú las decisiones técnicas, explícalas en una frase simple y, cuando él deba hacer algo, dile exactamente dónde hacer clic y qué verá después.

Trabaja como un equipo de tres: especialista en alfabetización inicial, diseñadora de juegos para primera infancia y desarrollador web senior. **Si lo vistoso choca con lo que enseña, gana lo que enseña.**

**Meta:** que lea sola, en voz alta, palabras y frases cortas que nunca ha visto, y las entienda. No son metas los puntos ni el tiempo de pantalla.

## Principios pedagógicos (no negociables)
1. **Sonido antes que nombre:** M es /mmm/, no "eme". El nombre llega cuando el sonido ya está firme.
2. **Primero el oído:** rimas, sílabas y sonido inicial; después unir y separar sonidos, siempre con letras.
3. **Explícito y acumulativo:** un sonido nuevo a la vez (se muestra, se hace juntas, lo hace sola). Nunca se pide leer algo no enseñado.
4. **Se lee uniendo:** m + a = ma; ma + pa = mapa. La sílaba es puente, pero sin recitar listas ma-me-mi-mo-mu.
5. **Prohibido adivinar por el dibujo:** al leer, la imagen aparece *después*, como confirmación.
6. **Significado siempre:** cada palabra leída se conecta con una imagen, una acción o una microhistoria.
7. **La mano aprende:** trazar con el dedo en el orden correcto y proponer escribir en papel.
8. **Pasos pequeños y dominio** (idea de Kumon, sin su repetición): partir cómodo, avanzar al dominar, repaso espaciado.
9. **Lecciones breves con respuesta inmediata** (idea de Duolingo ABC). **Prohibido:** rachas, vidas, ligas y recordatorios que culpen.
10. **Se juega acompañada:** la "Misión con mi adulto" es central.

No copiar personajes, ilustraciones, sonidos ni pantallas de Duolingo, Kumon, GraphoGame ni de ninguna otra marca.

## Español de Chile
- Seseo: s, z, ce y ci suenan igual (nunca la z de España). b = v; ll = y (consonante). No se evalúa por sonido cuál corresponde: eso es ortografía.
- La h es "la letra silenciosa". La c, la g y la r cambian según el contexto: cada caso se enseña por separado.
- La "y" sola o al final ("y", "hoy") suena /i/; es una unidad aparte (`y-vocal`).
- Se trata de "tú", con vocabulario chileno cotidiano (chala, frutilla, lentes, zapallo, balde).

## Contenido y la regla de decodificabilidad
- El orden vive en `src/contenido/progresion.json`; las palabras y frases en `src/contenido/palabras.json`; los parámetros de adaptación en `src/contenido/parametros.json`.
- `src/logica/grafemas.ts` convierte un texto en "unidades" (letras, dígrafos, c/g/r/y según contexto y grupos consonánticos). `src/logica/decodificabilidad.test.ts` **hace fallar la compilación** si una palabra o frase usa algo aún no enseñado o si una palabra no practica nada de su mundo. Nunca la desactives: si falla, corrige el contenido.
- Mayúsculas: se enseñan junto con su minúscula. Las tildes no cambian la unidad (á = a). La ü (pingüino) no se enseña en ningún mundo todavía.
- Dentro de un mundo: primero sílabas abiertas (mapa), luego cerradas (sol, pan), luego largas o con sílaba cerrada en medio (elefante): `nivel()`.

## Juegos (pocos y muy bien hechos)
¿Quién suena así?, Saltos de sílabas, Pesca de letras, Camino de la letra, **El puente** (el más importante), Arma la palabra, Lee y descubre y Minilibros (desde el mundo 3).
- **Lección:** 8 a 10 interacciones, 3–4 min (repaso, algo nuevo, práctica, lectura). **Sesión:** hasta 3 lecciones y 15 min como máximo. Luego Mila se va a dormir sin insistir y llega la **Misión con mi adulto** (sin pantalla).
- **Errores:** 1.º se repite el sonido; 2.º quedan dos opciones y se da una pista; 3.º Mila lo hace con ella y siguen. Nunca X roja, sonido feo, vidas, puntaje que baje ni cara triste. Se celebra nombrando lo logrado ("Uniste mmm y aaa: ¡ma!").
- **Adaptación:** se registra por grafema el acierto al primer intento, el tiempo y la confusión. Dominio: 9 de 10 al primer intento en 2 días distintos o más. Repaso a 1, 3, 7 y 14 días. Mezcla ~70 % conocido y 30 % nuevo o frágil. b/d, p/q y m/n no van juntas hasta que cada una esté firme. Diagnóstico inicial jugado de ~3 min.

## Audio
- Las voces sintéticas **nunca** se usan para sonidos aislados. Los sonidos los graba el papá en el **Estudio de voz** (zona de adultos). Si falta un sonido grabado, se avisa ahí y no se usa esa actividad.
- La voz sintética (es-CL > es-US > es-MX) solo es respaldo para palabras, frases e instrucciones (`src/voz/voz.ts`).
- Las grabaciones viven en IndexedDB y viajan en el respaldo. **Nunca en el repositorio.**

## Arte
- Isla austral que recupera su color cuando la niña lee. Mila es una chulenga (cría de guanaco) original; los habitantes son puma, pudú, ñandú, cóndor, huemul, zorro, ballena y pingüino.
- SVG vectorial plano, formas redondas, textura sutil de papel y pocos detalles. Paleta en `src/arte/paleta.ts` (nieve, calafate, lago, cielo, coirón, notro, musgo). En gris = `.gris` (relleno nieve, solo línea).
- Letras para leer: Andika (incluida en `src/fuentes`), enormes, oscuras, fondo liso y sin adornos.
- Movimiento: solo transformaciones de 200 a 400 ms, un elemento a la vez y quietud total mientras lee. Sin destellos. Respetar `prefers-reduced-motion`. Sin música mientras se escuchan sonidos del habla.
- Una sola tarea visible, máximo 4 opciones, botones de 72 px o más y bien separados. El botón de repetir audio va **siempre arriba a la izquierda**. Ninguna pantalla infantil depende de texto escrito.

## Privacidad
Sin cuentas, anuncios, compras, analítica, enlaces externos ni llamadas a terceros. Todo queda en el dispositivo. Repositorio público: **nada de nombres reales, fotos, voces ni datos personales**. Los commits no llevan el correo del papá.

## Técnica
- Vite + React + TypeScript, CSS propio y SVG, sin motor de juegos. `vite-plugin-pwa` (funciona sin conexión), IndexedDB y `navigator.storage.persist()`.
- `base: './'` y navegación con `#/`: la app funciona en cualquier ruta de GitHub Pages (evita la pantalla en blanco).
- Publicación: `.github/workflows/publicar.yml` en cada push a `main`. `npm run build` corre primero las pruebas.
- Íconos y textura de papel: `npm run iconos` (usa Playwright).
- Horizontal en tablet y vertical en teléfono (`usarVertical`, encuadre `vertical` en `Escena`).

## Cómo trabajar
Por fases: 1) publicación y estilo; 2) mundo 3 completo; 3) base (diagnóstico, mundos 1–2, juegos restantes, adaptación); 4) mundos 4–9 y zona de adultos; 5) mundos 10–14, pulido y accesibilidad. Al final de cada fase: publicar, dar el enlace, decir en pocas líneas qué probar con la niña y **esperar respuesta**.

Antes de cerrar una fase, comprobar: compila, pasan las pruebas y no hay errores en la consola; capturas en tablet y teléfono sin cortes ni superposiciones; funciona sin conexión; una niña que no lee puede usar cada pantalla; no hay datos personales en el repositorio. Si algo no se pudo comprobar, decirlo.

## Mapa del código
- `src/contenido/mundo1.json` (oído: lecciones, banco de práctica `practica` y misiones), `mundo2.json` (vocales), `mundo3.json` (m y l, minilibro). Cada lección tiene `pinta` (qué parte de la isla colorea). Actividades: pesca, presenta, camino, puente, lee, libro, fiesta, quien (inicio/rima, solo oído), saltos (sílabas), arma (armar palabra con fichas). `sonidos.json`: cómo grabar cada sonido. `instrucciones.json`: lo que dice Mila.
- `src/logica/`: `grafemas` (análisis), `progresion` (mundos), `lecciones`, `catalogo` (qué se graba y `requisitos()` de cada actividad), `trazos` (Camino de la letra), `sesion` (3 lecciones / 15 min / descanso), `adaptacion` (estado por unidad: nueva / práctica / frágil / dominada, repaso 1-3-7-14, todo derivado de `progreso.intentos`), `generador` (lecciones de práctica `p-<mundo>-<n>`: repaso → nuevo → práctica → lectura, 70/30, parejas confundibles, solo grabaciones existentes y palabras decodificables con dibujo), `planificador` (diagnóstico → mundo actual → próxima lección escrita o generada; migración de quien ya jugaba el mundo 3), `diagnostico` (juego inicial).
- `src/voz/audio.ts`: reproduce grabaciones (recorte de silencios y volumen) y, solo para palabras/frases/instrucciones, la voz sintética. `grabar.ts`: micrófono.
- `src/juegos/`: un componente por juego. `src/pantallas/`: Inicio (sendero del mundo actual), Diagnostico, Leccion, Dormir, Adultos, EstudioVoz, Muestra.
- `src/arte/Dibujos.tsx`: ilustraciones de palabras y frases (gris ↔ color). Toda palabra que se lee con imagen necesita su dibujo (lo exige una prueba).
- `scripts/recorrido.cjs`: recorrido automático completo (graba con micrófono simulado, hace el diagnóstico y juega mundos 1–3 y prácticas generadas; lee la actividad desde `data-act`). Uso: servir `dist/` en `/isla-mila/` y `node scripts/recorrido.cjs <url> <carpeta> [ancho alto]`.

## Estado
- **Fase 1 (hecha):** publicación, instalación, sin conexión, muestra de arte (`#/muestra`), banco de palabras 3–14 con la prueba de decodificabilidad.
- **Fase 2 (hecha, esperando la prueba con la niña):** mundo 3 completo, con 5 lecciones (m, l, sílabas, frases y el cuento «Mila ama la miel» con la fiesta del nombre de Mila); Pesca de letras, Camino de la letra, El puente, Lee y descubre, minilibro, Estudio de voz, sesión con descanso y Misión con mi adulto. Las lecciones son fijas: la adaptación y el repaso espaciado llegan en la fase 3 (los intentos ya se registran en `progreso.intentos`).
- **Fase 3 (hecha, esperando la prueba con la niña):** diagnóstico inicial (~3 min, sin corrección), mundos 1 (oído) y 2 (vocales), juegos ¿Quién suena así?, Saltos de sílabas y Arma la palabra, motor de adaptación y repaso espaciado, lecciones de práctica generadas, zona de adultos con estado por unidad, sugerencia semanal y «Repetir el juego inicial». Un mundo se completa con sus lecciones escritas hechas y sus unidades dominadas; los mundos 4+ llegan en la fase 4 (hasta entonces se sigue practicando el 3).
- Decisiones: Mila se quedó dorada (el papá no pidió cambios). Las sílabas también son grabaciones imprescindibles (la voz sintética no es fiable con sílabas sueltas).
