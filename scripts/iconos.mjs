// Genera los íconos de la app y la textura de papel. Uso: npm run iconos
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // usa el Playwright instalado en el equipo
import { writeFileSync } from 'node:fs';

const C = { nieve: '#FAFCFD', calafate: '#3B2E5A', lago: '#1F6F8B', coiron: '#F2C14E', coironOscuro: '#D9A23E', coironClaro: '#FBE6B0', notro: '#D9472B', cielo: '#CFE8F3' };
const l = `stroke="${C.calafate}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
// cabeza de Mila (mismas formas que src/arte/Mila.tsx)
const cabeza = `
  <path fill="${C.coiron}" ${l} d="M108 112 C 116 86, 122 66, 126 50 L 150 54 C 146 76, 142 100, 138 128 Z"/>
  <path fill="${C.coironOscuro}" ${l} d="M124 34 C 114 22, 114 8, 120 2 C 130 10, 134 22, 132 34 Z"/>
  <path fill="${C.coiron}" ${l} d="M138 32 C 132 18, 136 6, 144 2 C 150 12, 150 24, 146 34 Z"/>
  <ellipse fill="${C.coiron}" ${l} cx="140" cy="44" rx="25" ry="20"/>
  <ellipse fill="${C.coironClaro}" ${l} cx="161" cy="53" rx="15" ry="12"/>
  <path d="M170 50 q 3 1 3 4" fill="none" ${l} stroke-width="2.5"/>
  <path d="M156 60 q 6 4 12 0" fill="none" ${l} stroke-width="2.5"/>
  <circle cx="146" cy="39" r="6.5" fill="${C.calafate}"/><circle cx="148.5" cy="36.5" r="2.2" fill="${C.nieve}"/>
  <circle cx="150" cy="52" r="5" fill="${C.notro}" opacity=".28"/>`;

// zona útil del dibujo: x 104..182, y 0..92 → centrada
const icono = (adaptable) => {
  const escala = adaptable ? 3.3 : 4.4;
  const cx = 143, cy = 50;
  const fondo = adaptable
    ? `<rect width="512" height="512" fill="${C.lago}"/>`
    : `<rect x="16" y="16" width="480" height="480" rx="112" fill="${C.lago}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${fondo}
    <circle cx="256" cy="${adaptable ? 300 : 330}" r="${adaptable ? 120 : 170}" fill="${C.cielo}" opacity=".35"/>
    <clipPath id="r"><rect x="16" y="16" width="480" height="480" rx="${adaptable ? 0 : 112}"/></clipPath>
    <g clip-path="url(#r)"><g transform="translate(256 ${adaptable ? 270 : 262}) scale(${escala}) translate(${-cx} ${-cy})">${cabeza}</g></g></svg>`;
};

const papel = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .23  0 0 0 0 .18  0 0 0 0 .35  0 0 0 .09 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>`;

writeFileSync('public/favicon.svg', icono(false));
const b = await chromium.launch();
const p = await b.newPage();
const foto = async (svg, tam, ruta, transparente = true) => {
  await p.setViewportSize({ width: tam, height: tam });
  await p.setContent(`<style>html,body{margin:0;background:transparent}svg{width:${tam}px;height:${tam}px;display:block}</style>${svg}`);
  await p.screenshot({ path: ruta, omitBackground: transparente });
};
await foto(icono(false), 192, 'public/iconos/icono-192.png');
await foto(icono(false), 512, 'public/iconos/icono-512.png');
await foto(icono(true), 512, 'public/iconos/icono-adaptable-512.png', false);
await foto(icono(true), 180, 'public/iconos/icono-180.png', false);
await foto(papel, 160, 'src/arte/papel.png');
await b.close();
console.log('íconos listos');
