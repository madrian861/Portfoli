/* ============================================================
   INTERFAZ — panel de detalle, vista CV, tema, teclado y URL
   ============================================================ */

const $ = (sel) => document.querySelector(sel);
const NODO_POR_ID = Object.fromEntries(NODOS.map(n => [n.id, n]));

// Recorrido lineal por todo el contenido (botones Anterior / Siguiente)
// (sigue el orden de NODOS en contenido.js)
const RECORRIDO = NODOS.map(n => n.id);

// De quién cuelga cada nodo (para la miga de pan del panel)
function padreDe(n) {
  if (n.tipo === 'centro') return null;
  if (n.tipo === 'principal') return 'adrian';
  if (n.tipo === 'host' || n.zona === 'opentech') return 'proyectos';
  return 'servidor';
}

const esTactil = matchMedia('(pointer: coarse)').matches;

/* ============================================================
   1. SECCIONES DEL PANEL
   ============================================================
   Cada tipo de sección sabe pintarse a sí mismo. Todas van dentro
   de un <details>: plegable y accesible sin escribir JavaScript.
*/
const lista = (items) => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

const PINTAR = {
  texto: (s) => s.parrafos.map(p => `<p>${p}</p>`).join(''),

  lista: (s) => lista(s.items),

  trayectoria: () => `<ol class="linea">${DATOS.experiencia.map(e => `
    <li>
      <p class="linea-cuando">${e.cuando}</p>
      <p class="linea-que">${e.puesto}</p>
      <p class="linea-donde">${e.empresa}</p>
      ${e.nota ? `<p class="linea-nota">${e.nota}</p>` : ''}
      ${lista(e.puntos)}
    </li>`).join('')}</ol>`,

  formacion: () => `<ol class="linea">${DATOS.formacion.map(f => `
    <li>
      <p class="linea-cuando">${f.cuando}</p>
      <p class="linea-que">${f.titulo}</p>
      <p class="linea-donde">${f.centro}</p>
      ${f.nota ? `<p class="linea-nota">${f.nota}</p>` : ''}
      ${f.puntos ? lista(f.puntos) : ''}
    </li>`).join('')}</ol>`,

  idiomas: () => `<dl class="pares">${DATOS.idiomas.map(i =>
    `<div><dt>${i.idioma}</dt><dd>${i.nivel}</dd></div>`).join('')}</dl>`,

  // El primer grupo (uso real en el trabajo) lleva el borde más marcado
  habilidades: () => DATOS.habilidades.map((g, i) => `
    <div class="grupo-habilidades">
      <p class="grupo-nombre">${g.grupo}</p>
      <p class="grupo-nota">${g.nota}</p>
      <ul class="fichas${i === 0 ? ' fichas-fuerte' : ''}">${g.items.map(i => `<li>${i}</li>`).join('')}</ul>
    </div>`).join(''),

  personales: () => `<dl class="pares pares-apilados">${DATOS.personales.map(p =>
    `<div><dt>${p.nombre}</dt><dd>${p.prueba}</dd></div>`).join('')}</dl>`,

  incidentes: (s) => s.items.map(i => `
    <details class="incidente">
      <summary>${i.titulo}</summary>
      <dl class="pares pares-apilados">
        <div><dt>Síntoma</dt><dd>${i.sintoma}</dd></div>
        <div><dt>Causa</dt><dd>${i.causa}</dd></div>
        <div><dt>Solución</dt><dd>${i.solucion}</dd></div>
        <div><dt>Lección</dt><dd>${i.leccion}</dd></div>
      </dl>
    </details>`).join(''),

  diagrama: (s) => `<figure class="diagrama">${DIAGRAMAS[s.nombre]()}
    ${s.pie ? `<figcaption>${s.pie}</figcaption>` : ''}</figure>`,

  contacto: () => `
    <ul class="contacto">
      <li><span class="contacto-tipo">Correo</span>
        <a href="mailto:${DATOS.email}">${DATOS.email}</a>
        <button class="boton-mini" data-copiar="${DATOS.email}">Copiar</button></li>
      <li><span class="contacto-tipo">LinkedIn</span>
        <a href="${DATOS.linkedin}" target="_blank" rel="noopener">linkedin.com/in/adrian-malai</a></li>
      <li><span class="contacto-tipo">GitHub</span>
        <a href="${DATOS.github}" target="_blank" rel="noopener">github.com/madrian861</a></li>
      <li><span class="contacto-tipo">Ciudad</span> ${DATOS.lugar}</li>
    </ul>`,

  proyectos: () => {
    const grupo = (zona) => NODOS.filter(n => n.zona === zona).map(n => `
      <li><button class="enlace-nodo" data-abrir="${n.id}">
        <span class="enlace-titulo">${n.titulo}</span>
        <span class="enlace-frase">${n.frase}</span>
      </button></li>`).join('');
    return Object.entries(ZONAS).map(([id, z]) => `
      <p class="grupo-nombre">${z.titulo}</p>
      <ul class="lista-nodos">${grupo(id)}</ul>`).join('');
  }
};

/* ============================================================
   2. PANEL DE DETALLE
   ============================================================ */
const panel = $('#panel');
const panelContenido = $('#panel-contenido');
let abierto = null;

function pintarPanel(id) {
  const n = NODO_POR_ID[id];

  // Miga de pan: dónde estás dentro del mapa
  const ruta = [];
  for (let p = padreDe(n); p; p = padreDe(NODO_POR_ID[p])) ruta.unshift(p);
  const miga = ruta.length
    ? `<nav class="miga" aria-label="Dónde estás">${ruta.map(p =>
        `<button data-abrir="${p}">${NODO_POR_ID[p].tipo === 'centro' ? 'Inicio' : NODO_POR_ID[p].titulo}</button>`).join('<span aria-hidden="true">/</span>')}</nav>`
    : '';

  const frase = n.tipo === 'centro' ? DATOS.resumen : n.frase;

  panelContenido.innerHTML = `
    ${miga}
    <h2 id="panel-titulo" tabindex="-1">${n.titulo}</h2>
    <p class="panel-frase">${frase}</p>
    ${n.secciones.map(s => `
      <details class="seccion"${s.abierta ? ' open' : ''}>
        <summary>${s.titulo}</summary>
        <div class="seccion-cuerpo">${PINTAR[s.tipo](s)}</div>
      </details>`).join('')}`;

  $('#panel-cinta').textContent = n.cinta;
  $('#panel-cinta').classList.toggle('cinta-amarilla', n.tipo === 'centro');

  // Anterior / siguiente en el recorrido
  const i = RECORRIDO.indexOf(id);
  const ant = RECORRIDO[i - 1], sig = RECORRIDO[i + 1];
  $('#panel-nav').innerHTML = `
    ${ant ? `<button class="boton-nav" data-abrir="${ant}"><span class="nav-dir">Anterior</span>${NODO_POR_ID[ant].titulo}</button>` : '<span></span>'}
    ${sig ? `<button class="boton-nav boton-sig" data-abrir="${sig}"><span class="nav-dir">Siguiente</span>${NODO_POR_ID[sig].titulo}</button>` : ''}`;
  panel.querySelector('.panel-scroll').scrollTop = 0;
}

function abrirPanel(id) {
  if (!NODO_POR_ID[id]) return;
  pintarPanel(id);
  const yaAbierto = !panel.hidden;
  panel.hidden = false;
  document.body.classList.add('con-panel');
  requestAnimationFrame(() => panel.classList.add('visible'));
  abierto = id;
  Lienzo.setPanelAbierto(true);
  Lienzo.marcarSeleccionado(id);
  Lienzo.enfocarNodo(id, yaAbierto ? 600 : 750);
  $('#panel-titulo').focus({ preventScroll: true });
}

function cerrarPanel() {
  if (panel.hidden) return;
  panel.classList.remove('visible');
  document.body.classList.remove('con-panel');
  Lienzo.setPanelAbierto(false);
  Lienzo.marcarSeleccionado(null);
  const volverA = abierto && Lienzo.elementoNodo(abierto);
  abierto = null;
  setTimeout(() => { if (!panel.classList.contains('visible')) panel.hidden = true; }, 260);
  volverA?.focus({ preventScroll: true });
}

/* ============================================================
   3. VISTA CV (lineal e imprimible)
   ============================================================ */
function pintarCV() {
  const web = location.origin + location.pathname;
  const exp = DATOS.experiencia.map(e => `
    <div class="cv-item">
      <div class="cv-item-cabecera"><p class="cv-item-titulo">${e.puesto}, ${e.empresa}</p><p class="cv-item-fecha">${e.cuando}</p></div>
      ${e.nota ? `<p class="cv-item-nota">${e.nota}</p>` : ''}
      ${lista(e.puntos)}
    </div>`).join('');

  const form = DATOS.formacion.map(f => `
    <div class="cv-item">
      <div class="cv-item-cabecera"><p class="cv-item-titulo">${f.titulo}</p><p class="cv-item-fecha">${f.cuando}</p></div>
      <p class="cv-item-nota">${f.centro}${f.nota ? `. ${f.nota}` : ''}</p>
    </div>`).join('');

  const proyectos = ['coworking', 'servidor', 'asistente'].map(id => {
    const n = NODO_POR_ID[id];
    return `<div class="cv-item"><p class="cv-item-titulo">${n.titulo}</p><p class="cv-item-nota">${n.frase} ${n.claves.join('. ')}.</p></div>`;
  }).join('');

  $('#cv-hoja').innerHTML = `
    <header class="cv-cabecera">
      <img src="${DATOS.foto}" alt="Foto de ${DATOS.nombre}" width="210" height="287">
      <div>
        <h2>${DATOS.nombre}</h2>
        <p class="cv-titulo">${DATOS.titulo}</p>
        <ul class="cv-contacto">
          <li><a href="mailto:${DATOS.email}">${DATOS.email}</a></li>
          <li><a href="${DATOS.linkedin}">linkedin.com/in/adrian-malai</a></li>
          <li><a href="${DATOS.github}">github.com/madrian861</a></li>
          <li>${DATOS.lugar}</li>
        </ul>
      </div>
    </header>
    <div class="cv-columnas">
      <div class="cv-principal">
        <section><h3>Perfil</h3><p>${DATOS.resumen} ${DATOS.objetivo}</p></section>
        <section><h3>Experiencia</h3>${exp}</section>
        <section><h3>Proyectos</h3>${proyectos}</section>
        <section><h3>Formación</h3>${form}</section>
      </div>
      <aside class="cv-lateral">
        <section><h3>Habilidades técnicas</h3>${DATOS.habilidades.map(g =>
          `<p class="cv-grupo">${g.grupo}</p><ul class="cv-fichas">${g.items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('')}</section>
        <section><h3>Habilidades personales</h3><p class="cv-lista">${DATOS.personales.map(p => p.nombre).join(', ')}</p></section>
        <section><h3>Idiomas</h3>${DATOS.idiomas.map(i =>
          `<p class="cv-lista"><strong>${i.idioma}:</strong> ${i.nivel}</p>`).join('')}</section>
        <section><h3>Fuera del trabajo</h3>${DATOS.intereses.map(i =>
          `<p class="cv-lista"><strong>${i.nombre}.</strong> ${i.texto}</p>`).join('')}</section>
      </aside>
    </div>
    <p class="cv-pie">Versión interactiva: <a href="${web}">${web.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></p>`;
}

function mostrarCV() {
  const cv = $('#cv');
  if (!cv.hidden) return;
  pintarCV();
  cv.hidden = false;
  document.body.classList.add('modo-cv');
  cv.scrollTop = 0;
  $('#cv-volver').focus();
}

function ocultarCV() {
  const cv = $('#cv');
  if (cv.hidden) return;
  cv.hidden = true;
  document.body.classList.remove('modo-cv');
  $('#boton-cv').focus({ preventScroll: true });
}

/* ============================================================
   4. TEMA CLARO / OSCURO
   ============================================================
   localStorage puede fallar (modo privado, iframes): siempre con try/catch.
*/
function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  const boton = $('#boton-tema');
  const oscuro = tema === 'oscuro';
  boton.setAttribute('aria-pressed', String(oscuro));
  boton.setAttribute('aria-label', oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
  boton.title = oscuro ? 'Tema claro' : 'Tema oscuro';
}

function iniciarTema() {
  let guardado = null;
  try { guardado = localStorage.getItem('tema'); } catch (e) { /* sin almacenamiento */ }
  aplicarTema(guardado === 'oscuro' ? 'oscuro' : 'claro');
  $('#boton-tema').addEventListener('click', () => {
    const nuevo = document.documentElement.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
    aplicarTema(nuevo);
    try { localStorage.setItem('tema', nuevo); } catch (e) { /* sin almacenamiento */ }
  });
}

/* ============================================================
   5. RUTAS CON #hash
   ============================================================
   #asistente abre ese panel, #cv la vista CV y #mapa lo cierra todo.
   Así funcionan el botón "atrás" del navegador y los enlaces directos
   (por ejemplo: tu-web.vercel.app/#coworking).
*/
function ir(hash) {
  if (location.hash === hash) router();
  else location.hash = hash;
}

function router() {
  const h = location.hash.slice(1);
  if (h === 'cv') { mostrarCV(); return; }
  ocultarCV();
  if (NODO_POR_ID[h]) abrirPanel(h);
  else cerrarPanel();
}

/* ============================================================
   6. AYUDA CONTEXTUAL Y CONTROLES
   ============================================================ */
function textoAyuda(cerca) {
  if (cerca) return esTactil ? 'Toca una tarjeta para ver todo el detalle.' : 'Haz clic en una tarjeta para ver todo el detalle.';
  return esTactil
    ? 'Arrastra para moverte, pellizca para acercarte y toca un nodo para abrirlo.'
    : 'Arrastra para moverte, acércate con la rueda y haz clic en un nodo para abrirlo.';
}

function iniciarControles() {
  $('#boton-cv').addEventListener('click', () => ir('#cv'));
  $('#cv-volver').addEventListener('click', () => ir('#mapa'));
  $('#cv-pdf').addEventListener('click', () => window.print());
  $('#zoom-mas').addEventListener('click', () => Lienzo.zoomCentro(1.4));
  $('#zoom-menos').addEventListener('click', () => Lienzo.zoomCentro(1 / 1.4));
  $('#vista-general').addEventListener('click', () => {
    if (abierto) ir('#mapa');
    Lienzo.vistaGeneral();
  });
  panel.querySelector('.panel-cerrar').addEventListener('click', () => ir('#mapa'));

  // Botones dentro del panel: abrir otro nodo o copiar el correo
  panel.addEventListener('click', async (e) => {
    const abrir = e.target.closest('[data-abrir]');
    if (abrir) { ir(`#${abrir.dataset.abrir}`); return; }
    const copiar = e.target.closest('[data-copiar]');
    if (copiar) {
      try {
        await navigator.clipboard.writeText(copiar.dataset.copiar);
        copiar.textContent = 'Copiado';
      } catch (err) {
        copiar.textContent = 'No se pudo copiar';
      }
      setTimeout(() => { copiar.textContent = 'Copiar'; }, 1800);
    }
  });

  // Teclado: flechas para moverse, + y − para el zoom, 0 vista general, Esc cerrar
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('#cv').hidden) ir('#mapa');
      else if (abierto) ir('#mapa');
      return;
    }
    if (!$('#cv').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('#panel, input, textarea')) return;
    const paso = 90;
    const acciones = {
      ArrowLeft: () => Lienzo.moverTeclado(paso, 0),
      ArrowRight: () => Lienzo.moverTeclado(-paso, 0),
      ArrowUp: () => Lienzo.moverTeclado(0, paso),
      ArrowDown: () => Lienzo.moverTeclado(0, -paso),
      '+': () => Lienzo.zoomCentro(1.3),
      '=': () => Lienzo.zoomCentro(1.3),
      '-': () => Lienzo.zoomCentro(1 / 1.3),
      '0': () => Lienzo.vistaGeneral()
    };
    if (acciones[e.key]) { e.preventDefault(); acciones[e.key](); }
  });
}

/* ============================================================
   7. ARRANQUE
   ============================================================ */
iniciarTema();
iniciarControles();

Lienzo.iniciar({
  alAbrir: (id) => ir(`#${id}`),
  alCambiarNivel: (cerca) => { $('#ayuda').textContent = textoAyuda(cerca); },
  alMoverCamara: (s) => { $('#zoom-valor').textContent = `${Math.round(s * 100)} %`; }
});
$('#ayuda').textContent = textoAyuda(false);

addEventListener('hashchange', router);
addEventListener('beforeprint', pintarCV); // Ctrl+P desde el mapa también imprime el CV
router();
