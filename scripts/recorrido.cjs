// Recorrido completo (diagnóstico, mundos 1 a 3 y prácticas) con un navegador automático.
// Uso: node scripts/recorrido.cjs <url> <carpeta-capturas> [ancho alto]
// Graba los sonidos imprescindibles con un micrófono simulado y juega las 5 lecciones.
const { chromium } = require('playwright');
const path = require('path');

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

  // 2. Primera vez: bienvenida y juego inicial (diagnóstico)
  await p.goto(URL + '#/');
  await espera(500);
  await foto('inicio');
  await p.click('[aria-label="Jugar"]');
  await p.waitForFunction(() => location.hash === '#/diagnostico', null, { timeout: 30000 });
  const vistas = new Set();
  for (let paso = 0; paso < 80; paso++) {
    if (!(await p.evaluate(() => location.hash === '#/diagnostico'))) break;
    const q = await actual(p);
    if (!q) { await espera(200); continue; }
    const clave = 'diag-' + q.i;
    if (vistas.has(clave)) { await espera(150); continue; }
    vistas.add(clave);
    // oído: responde mal a propósito (para empezar en el mundo 1); letras: bien
    if (q.act.tipo === 'oido') {
      await p.waitForSelector('.quien.listo', { timeout: 20000 });
      if (!vistas.has('f-diag-oido')) { vistas.add('f-diag-oido'); await foto('diag-oido'); }
      const mala = q.act.opciones.find((o) => o !== q.act.correcta);
      await p.click(`.tarjeta-dibujo:has(> svg[aria-label="${mala}"])`);
    } else {
      await p.waitForSelector('.pesca.listo', { timeout: 20000 });
      if (!vistas.has('f-diag-letra')) { vistas.add('f-diag-letra'); await foto('diag-letra'); }
      await p.click(`.pesca .ficha[aria-label="${q.act.sonido}"]`);
    }
    process.stdout.write(`diag ${q.i} ${q.act.tipo} ✓  `);
    await espera(300);
  }
  await p.waitForFunction(() => location.hash.startsWith('#/leccion/'), null, { timeout: 30000 });
  const tras = await p.evaluate(() => location.hash);
  console.log('\ntras el diagnóstico va a:', tras);

  // 3. Lecciones: mundo 1, mundo 2, prácticas generadas y parte del mundo 3
  const LISTA = (process.env.LECCIONES || '1-1,1-2,1-3,2-1,2-2,2-3,p-1-4,p-2-5,p-3-6,p-3-7,3-1,3-5').split(',');
  for (const id of LISTA) {
    await p.goto(URL + '#/leccion/' + id);
    await espera(300);
    process.stdout.write(`\n${id}: `);
    for (let paso = 0; paso < 200; paso++) {
      const hash = await p.evaluate(() => location.hash);
      if (hash.startsWith('#/dormir')) { if (!vistas.has('dormir')) { vistas.add('dormir'); await espera(800); await foto('dormir'); } break; }
      if (await p.locator('[aria-label="Otra lección"]').count()) { if (!vistas.has('fin')) { vistas.add('fin'); await foto('fin-leccion'); } break; }
      const q = await actual(p);
      if (!q) { await espera(200); continue; }
      const clave = `${id}-${q.i}`;
      if (vistas.has(clave)) { await espera(150); continue; }
      vistas.add(clave);
      process.stdout.write(`${q.act.tipo} `);
      await jugar(p, q.act, foto, vistas);
    }
  }
  console.log('');
  // 4. Zona de adultos con el estado
  await p.goto(URL + '#/adultos');
  await espera(600);
  await p.screenshot({ path: path.join(OUT, `${ANCHO}x${ALTO}-adultos.png`), fullPage: true });
  console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores en consola');
  await b.close();
})();

/** Actividad en pantalla (la app la deja en data-act para las pruebas). */
async function actual(p) {
  return p.evaluate(() => {
    const el = document.querySelector('.actividad[data-act]');
    if (!el) return null;
    const i = [...document.querySelectorAll('.piedras span')].findIndex((s) => s.classList.contains('actual'));
    return { i, act: JSON.parse(el.getAttribute('data-act')) };
  });
}

async function avanzo(p) {
  try { await avanzo1(p); } catch (e) {
    const estado = await p.evaluate(() => ({ hash: location.hash, act: document.querySelector('.actividad')?.getAttribute('data-act'), html: document.querySelector('.zona')?.innerHTML.slice(0, 600) }));
    await p.screenshot({ path: path.join(OUT, 'ATASCO.png') });
    console.log('\nATASCO', JSON.stringify(estado));
    throw e;
  }
}
let antesAct = null; // estado al empezar la actividad actual
const estadoPantalla = (p) => p.evaluate(() => location.hash + '|' + [...document.querySelectorAll('.piedras span')].findIndex((s) => s.classList.contains('actual')));
async function avanzo1(p) {
  const antes = antesAct ?? await p.evaluate(() => location.hash + '|' + [...document.querySelectorAll('.piedras span')].findIndex((s) => s.classList.contains('actual')));
  await p.waitForFunction((a) => location.hash + '|' + [...document.querySelectorAll('.piedras span')].findIndex((s) => s.classList.contains('actual')) !== a, antes, { timeout: 25000 });
}

async function jugar(p, act, foto, vistas) {
  antesAct = await estadoPantalla(p);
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
    await p.click(`.tarjeta-dibujo:has(> svg[aria-label="${etiqueta}"])`);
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
  } else if (act.tipo === 'quien') {
    await p.waitForSelector('.quien.listo', { timeout: 30000 });
    if (primera('quien-' + act.modo)) await foto('quien-' + act.modo);
    await p.click(`.tarjeta-dibujo:has(> svg[aria-label="${act.correcta}"])`);
    await avanzo(p);
  } else if (act.tipo === 'saltos') {
    await p.waitForSelector('.saltos.listo', { timeout: 20000 });
    const piedras = p.locator('.saltos-piedra');
    for (let k = 0; k < act.silabas.length; k++) { await piedras.nth(k).click(); await espera(150); }
    if (primera('saltos')) await foto('saltos');
    await p.click('[aria-label="La otra orilla"]');
    await avanzo(p);
  } else if (act.tipo === 'arma') {
    await p.waitForSelector('.arma.listo', { timeout: 20000 });
    if (primera('arma')) await foto('arma');
    for (let k = 0; k < 8; k++) {
      const falta = await p.evaluate(() => document.querySelector('.arma')?.getAttribute('data-falta') ?? '');
      if (!falta) break;
      await p.click(`.arma-fichas .ficha[aria-label="${falta}"]:not(:disabled)`);
      await espera(400);
      if (k === 1 && primera('arma-medio')) await foto('arma-medio');
    }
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
