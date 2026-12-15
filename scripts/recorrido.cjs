// Recorrido completo del mundo 3 con un navegador automático.
// Uso: node scripts/recorrido.cjs <url> <carpeta-capturas> [ancho alto]
// Graba los sonidos imprescindibles con un micrófono simulado y juega las 5 lecciones.
const { chromium } = require('playwright');
const path = require('path');
const mundo = require('../src/contenido/mundo3.json');

const URL = process.argv[2] || 'http://localhost:8765/isla-mila/';
const OUT = process.argv[3] || '.';
const ANCHO = +(process.argv[4] || 1280), ALTO = +(process.argv[5] || 800);
const errores = [];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: ANCHO, height: ALTO }, hasTouch: true, permissions: ['microphone'] });
  // la voz sintética termina al instante en las pruebas
  await ctx.addInitScript(() => { window.speechSynthesis.speak = (u) => setTimeout(() => u.onend && u.onend(), 30); });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('pageerror: ' + e.message));
  const foto = async (n) => p.screenshot({ path: path.join(OUT, `${ANCHO}x${ALTO}-${n}.png`) });

  // 1. Estudio de voz
  await p.goto(URL + '#/estudio');
  await p.waitForSelector('.lista-grabar');
  await foto('estudio');
  for (let n = 0; n < 40; n++) {
    const li = p.locator('.lista-grabar li.falta:has(.dice.grande)').first();
    if (!(await li.count())) break;
    await li.locator('button', { hasText: 'Grabar' }).click();
    await espera(1300);
    await li.locator('button', { hasText: 'Listo' }).click();
    await espera(900);
  }
  const faltan = await p.locator('.lista-grabar li.falta:has(.dice.grande)').count();
  console.log('imprescindibles sin grabar:', faltan);
  await foto('estudio-listo');

  // 2. Jugar
  await p.goto(URL + '#/');
  await espera(500);
  await foto('inicio');
  await p.click('[aria-label="Jugar"]');
  const vistas = new Set();
  for (let paso = 0; paso < 120; paso++) {
    await espera(250);
    const hash = await p.evaluate(() => location.hash);
    if (hash.startsWith('#/dormir')) {
      await espera(800); await foto('dormir');
      console.log('Mila se fue a dormir tras 3 lecciones');
      await p.goto(URL + '#/leccion/3-4'); continue;
    }
    if (!hash.startsWith('#/leccion/')) {
      // fin de lección: escena pintándose
      if (await p.locator('[aria-label="Otra lección"]').count()) {
        if (!vistas.has('fin')) { vistas.add('fin'); await foto('fin-leccion'); }
        await p.click('[aria-label="Otra lección"]');
      }
      continue;
    }
    const id = hash.split('/')[2];
    if (await p.locator('[aria-label="Otra lección"]').count()) {
      if (!vistas.has('fin')) { vistas.add('fin'); await foto('fin-leccion'); }
      if (id === '3-5') { console.log('terminó la lección 3-5'); break; }
      await p.click('[aria-label="Otra lección"]'); continue;
    }
    const piedras = p.locator('.piedras span');
    if (!(await piedras.count())) continue;
    const i = await p.evaluate(() => [...document.querySelectorAll('.piedras span')].findIndex((s) => s.classList.contains('actual')));
    const act = mundo.lecciones.find((l) => l.id === id).actividades[i];
    if (!act) continue;
    const clave = `${id}-${i}`;
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    process.stdout.write(`${clave} ${act.tipo} `);
    await jugar(p, act, foto, vistas);
    console.log('✓');
  }
  console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores en consola');
  await b.close();
})();

async function avanzo(p) {
  const antes = await p.evaluate(() => location.hash + '|' + [...document.querySelectorAll('.piedras span')].findIndex((s) => s.classList.contains('actual')));
  await p.waitForFunction((a) => location.hash + '|' + [...document.querySelectorAll('.piedras span')].findIndex((s) => s.classList.contains('actual')) !== a, antes, { timeout: 25000 });
}

async function jugar(p, act, foto, vistas) {
  const primera = (t) => { if (vistas.has('foto-' + t)) return false; vistas.add('foto-' + t); return true; };
  if (act.tipo === 'pesca') {
    await p.waitForSelector('.pesca .ficha');
    await espera(300);
    if (primera('pesca')) await foto('pesca');
    await p.click(`.pesca .ficha[aria-label="${act.sonido}"]`);
    await avanzo(p);
  } else if (act.tipo === 'presenta') {
    await p.waitForSelector('.presenta-ejemplo.visible', { timeout: 15000 });
    if (primera('presenta')) await foto('presenta');
    await p.click('.ficha-gigante'); await espera(300); await p.click('.ficha-mayuscula');
    await p.click('[aria-label="Seguir"]', { timeout: 10000 });
  } else if (act.tipo === 'camino') {
    await p.waitForSelector('.camino-caja');
    await espera(300);
    if (primera('camino')) await foto('camino');
    for (let t = 0; t < 4; t++) {
      if (!(await p.locator('.camino-caja path[stroke-dasharray="3 4"]').count())) break;
      const d = await p.getAttribute('.camino-caja path[stroke-dasharray="3 4"]', 'd');
      const pts = d.split(/[ML]/).filter(Boolean).map((s) => s.trim().split(' ').map(Number));
      const r = await p.locator('.camino-caja').boundingBox();
      const aPx = ([x, y]) => [r.x + (x / 100) * r.width + 4, r.y + (y / 100) * r.height + 3];
      await p.mouse.move(...aPx(pts[0])); await p.mouse.down();
      for (const q of pts) await p.mouse.move(...aPx(q), { steps: 2 });
      await p.mouse.up();
      await espera(150);
      if (t === 0 && primera('camino-medio')) await foto('camino-medio');
    }
    await avanzo(p);
  } else if (act.tipo === 'puente') {
    await p.waitForSelector('.puente-ficha.movil');
    if (act.modo === 'muestra') { await espera(1500); if (primera('puente-muestra')) await foto('puente-muestra'); await p.waitForSelector('.flecha-ayuda', { timeout: 20000 }); }
    else await espera(800);
    if (primera('puente')) await foto('puente');
    const a = await p.locator('.puente-ficha.movil').boundingBox();
    const bb = await p.locator('.puente-ficha:not(.movil)').boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
    for (let k = 1; k <= 20; k++) await p.mouse.move(a.x + a.width / 2 + ((bb.x - a.x) * k) / 20, a.y + a.height / 2);
    await p.mouse.up();
    await espera(act.modo === 'sola' ? 3500 : 1200);
    if (act.palabra && primera('puente-palabra')) await foto('puente-palabra');
    await avanzo(p);
  } else if (act.tipo === 'lee') {
    await espera(400);
    if (primera(act.texto.includes(' ') ? 'lee-frase-texto' : 'lee-texto')) await foto(act.texto.includes(' ') ? 'lee-frase-texto' : 'lee-texto');
    await p.waitForSelector('.lee-opciones.visible .tarjeta-dibujo', { timeout: 20000 });
    if (primera(act.texto.includes(' ') ? 'lee-frase' : 'lee')) await foto(act.texto.includes(' ') ? 'lee-frase' : 'lee');
    const etiqueta = act.texto.replace(/[.¡!,]/g, '').replace(/^mila$/i, 'Mila');
    await p.click(`.tarjeta-dibujo:has(svg[aria-label="${etiqueta}"])`);
    await espera(500);
    if (primera('lee-bien')) await foto('lee-bien');
    await avanzo(p);
  } else if (act.tipo === 'libro') {
    for (let k = 0; k < 7; k++) {
      await p.waitForSelector('.ventana.lista', { timeout: 15000 });
      if (k === 1 && primera('libro-tapado')) await foto('libro-tapado');
      await p.click('.ventana');
      await p.waitForSelector('[aria-label="Dar vuelta la página"]', { timeout: 15000 });
      if (k === 3 && primera('libro')) await foto('libro');
      await p.click('[aria-label="Dar vuelta la página"]');
    }
    await p.waitForSelector('.pregunta .tarjeta-dibujo');
    if (primera('pregunta')) await foto('pregunta');
    await p.click('.pregunta .tarjeta-dibujo[aria-label="miel"]');
    await avanzo(p);
  } else if (act.tipo === 'fiesta') {
    await p.waitForSelector('.fiesta-nombre.lista', { timeout: 15000 });
    if (primera('fiesta-antes')) await foto('fiesta-antes');
    await p.click('.fiesta-nombre');
    await p.waitForSelector('[aria-label="Seguir"]', { timeout: 15000 });
    await foto('fiesta');
    await p.click('[aria-label="Seguir"]');
  }
}
