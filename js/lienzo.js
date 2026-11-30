/* ============================================================
   LIENZO — el mapa de red (pan + zoom con límites suaves)
   ============================================================
   Idea general (la misma que en la web de fotos, pero con pan/zoom):

   - Todo el mapa vive dentro de #mundo. Para movernos NO movemos
     cada nodo: movemos y escalamos #mundo entero con UNA transform:
         translate(cam.x, cam.y) scale(cam.s)
   - Coordenadas del mundo → pantalla:  pantalla = mundo * s + cam
     Y al revés:                         mundo = (pantalla - cam) / s
     Esta conversión es la que hace que el zoom vaya "hacia el ratón".
   - Zoom semántico: según cam.s, el mapa está "lejos" (solo cintas)
     o "cerca" (datos clave). Es la divulgación progresiva hecha zoom.
*/

const Lienzo = (() => {

  /* ---------- 1. CONFIGURACIÓN ---------- */
  const ZOOM_MIN = 0.15;       // tope absoluto (el real depende de la pantalla, ver zoomMinimo)
  const ZOOM_MAX = 2;
  const ZOOM_MIN_RELATIVO = 0.75; // se puede alejar hasta el 75 % de la vista general, no más
  // Límites del movimiento: como mucho un 35 % de la pantalla puede quedar
  // vacío por un lado. Si te pasas arrastrando, el mapa hace de goma y
  // vuelve a su sitio al soltar.
  const HUECO_MAX = 0.35;
  const GOMA_MAX = 0.25;       // al pasarte, como mucho un 25 % de la pantalla
  const UMBRAL_CERCA = 0.72;   // a partir de aquí se leen las tarjetas
  const HISTERESIS = 0.06;     // evita parpadeos justo en el umbral
  const ZOOM_GENERAL_MAX = 0.62; // la vista general siempre empieza "de lejos"
  const LUPA_RADIO = 260;      // efecto dock: radio en píxeles de pantalla
  const LUPA_MAX = 0.10;       // efecto dock: +10 % como mucho
  const REJILLA = 32;          // separación de los puntos del fondo

  const TAMANOS = {
    centro: { w: 480, h: 280 },
    principal: { w: 330, h: 272 },
    hijo: { w: 300, h: 252 },
    host: { w: 630, h: 170 }
  };

  // Dos disposiciones: pantallas apaisadas (ordenador) y verticales (móvil).
  // Cables: lista de puntos; las esquinas se redondean al dibujarlos.
  const DISPOSICIONES = {
    horizontal: {
      nodos: {
        adrian: [0, 0], contacto: [0, -500], fuera: [0, 520],
        experiencia: [-680, -280], formacion: [-680, 290],
        proyectos: [680, -280], habilidades: [680, 290],
        coworking: [1340, -740], servidor: [1340, -390],
        notas: [1175, -144], asistente: [1505, -144],
        alertas: [1175, 138], incidencias: [1505, 138]
      },
      zonas: { opentech: [1155, -902, 1525, -578], homelab: [990, -510, 1690, 300] },
      cables: [
        ['adrian', 'contacto', [[0, 0], [0, -500]]],
        ['adrian', 'fuera', [[0, 0], [0, 520]]],
        ['adrian', 'experiencia', [[0, 0], [-370, 0], [-370, -280], [-680, -280]]],
        ['adrian', 'formacion', [[0, 0], [-370, 0], [-370, 290], [-680, 290]]],
        ['adrian', 'proyectos', [[0, 0], [370, 0], [370, -280], [680, -280]]],
        ['adrian', 'habilidades', [[0, 0], [370, 0], [370, 290], [680, 290]]],
        ['proyectos', 'servidor', [[680, -280], [930, -280], [930, -390], [1340, -390]]],
        ['proyectos', 'coworking', [[680, -280], [930, -280], [930, -740], [1340, -740]]],
        ['servidor', 'notas', [[1340, -390], [1340, -144], [1175, -144]]],
        ['servidor', 'asistente', [[1340, -390], [1340, -144], [1505, -144]]],
        ['servidor', 'alertas', [[1340, -390], [1340, 138], [1175, 138]]],
        ['servidor', 'incidencias', [[1340, -390], [1340, 138], [1505, 138]]]
      ]
    },
    vertical: {
      nodos: {
        adrian: [0, 0], contacto: [0, -560], fuera: [0, 560],
        experiencia: [-380, -330], formacion: [-380, 330],
        proyectos: [380, -330], habilidades: [380, 330],
        coworking: [0, -1796], servidor: [0, -1444],
        notas: [-165, -1203], asistente: [165, -1203],
        alertas: [-165, -921], incidencias: [165, -921]
      },
      zonas: { opentech: [-185, -1958, 185, -1634], homelab: [-350, -1564, 350, -760] },
      cables: [
        ['adrian', 'contacto', [[0, 0], [0, -560]]],
        ['adrian', 'fuera', [[0, 0], [0, 560]]],
        ['adrian', 'experiencia', [[0, 0], [-380, 0], [-380, -330]]],
        ['adrian', 'formacion', [[0, 0], [-380, 0], [-380, 330]]],
        ['adrian', 'proyectos', [[0, 0], [380, 0], [380, -330]]],
        ['adrian', 'habilidades', [[0, 0], [380, 0], [380, 330]]],
        ['proyectos', 'servidor', [[380, -330], [380, -726], [0, -726], [0, -1444]]],
        ['proyectos', 'coworking', [[380, -330], [380, -1796], [0, -1796]]],
        ['servidor', 'notas', [[0, -1444], [0, -1203], [-165, -1203]]],
        ['servidor', 'asistente', [[0, -1444], [0, -1203], [165, -1203]]],
        ['servidor', 'alertas', [[0, -1444], [0, -921], [-165, -921]]],
        ['servidor', 'incidencias', [[0, -1444], [0, -921], [165, -921]]]
      ]
    }
  };

  /* ---------- 2. ESTADO ---------- */
  const cam = { x: 0, y: 0, s: 0.5 };
  let mapa, mundo, capaCables, minimapa, miniVista;
  let disp, orientacion;
  let limitesMundo = null;     // rectángulo que ocupa todo el mapa
  let cerca = false;
  let panelAbierto = false;
  let seleccionado = null;
  let vuelo = null;
  let opciones = {};
  const nodos = new Map();  // id → { datos, el, x, y, w, h }
  let cables = [];          // { de, a, path, paquete, largo }
  const padres = {};        // id → id del nodo del que cuelga
  const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 3. UTILIDADES ---------- */
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  // Polilínea → path SVG con las esquinas redondeadas (como un cable real)
  function rutaRedondeada(p, radio = 28) {
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length - 1; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], [cx, cy] = p[i + 1];
      const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by);
      const r = Math.min(radio, l1 / 2, l2 / 2);
      const x1 = bx - (bx - ax) / l1 * r, y1 = by - (by - ay) / l1 * r;
      const x2 = bx + (cx - bx) / l2 * r, y2 = by + (cy - by) / l2 * r;
      d += ` L${x1} ${y1} Q${bx} ${by} ${x2} ${y2}`;
    }
    const u = p[p.length - 1];
    return d + ` L${u[0]} ${u[1]}`;
  }

  // Zona de la pantalla que de verdad se ve (sin cabecera, barra inferior ni panel)
  function areaUtil() {
    const W = innerWidth, H = innerHeight;
    const arriba = 64, abajo = 64;
    const area = { x: 0, y: arriba, w: W, h: H - arriba - abajo };
    if (panelAbierto) {
      if (W > 760) area.w = W - Math.min(480, W * 0.42);
      else area.h = Math.max(140, H * 0.36 - arriba);
    }
    return area;
  }

  const profundidad = (id) => (padres[id] ? 1 + profundidad(padres[id]) : 0);

  /* ---------- 4. CONSTRUIR EL MAPA ---------- */
  function elegirOrientacion() {
    return innerWidth / innerHeight < 0.9 ? 'vertical' : 'horizontal';
  }

  function crearTarjeta(n) {
    const t = TAMANOS[n.tipo];
    const el = document.createElement('div');
    el.className = `nodo nodo-${n.tipo}`;
    el.dataset.id = n.id;
    el.style.width = `${t.w}px`;
    el.style.height = `${t.h}px`;

    // Un <button> transparente cubre toda la tarjeta: es lo que recibe el
    // foco con Tab y lo que anuncia un lector de pantalla ("Experiencia, botón")
    const boton = `<button class="nodo-boton" aria-describedby="f-${n.id}"><span class="solo-lector">Abrir ${n.titulo}</span></button>`;

    const led = n.estado
      ? `<span class="led led-${n.estado.color}" aria-hidden="true"></span><span class="estado">${n.estado.texto}</span>`
      : '';
    const cabecera = `<div class="nodo-cabecera">${led}<span class="abrir" aria-hidden="true"></span></div>`;
    const cinta = `<span class="cinta${n.tipo === 'centro' ? ' cinta-amarilla' : ''}" aria-hidden="true">${n.cinta}</span>`;

    if (n.tipo === 'centro') {
      el.innerHTML = `
        <div class="nodo-cuerpo">
          ${boton}${cinta}
          <figure class="centro-foto" aria-hidden="true">
            <img src="${DATOS.foto}" alt="" width="210" height="287" draggable="false">
            <span class="borde-pelicula">7</span><span class="borde-pelicula b2">7A</span>
          </figure>
          <div class="centro-texto">
            ${cabecera}
            <p class="centro-nombre">${DATOS.nombre}</p>
            <p class="centro-titulo">${DATOS.titulo}</p>
            <p class="frase nodo-detalle" id="f-${n.id}">${DATOS.lema}</p>
          </div>
        </div>`;
    } else {
      el.innerHTML = `
        <div class="nodo-cuerpo">
          ${boton}${cinta}
          <p class="nodo-lejos" aria-hidden="true">${n.titulo}</p>
          <div class="nodo-detalle">
            ${cabecera}
            <p class="nodo-titulo">${n.titulo}</p>
            <p class="frase" id="f-${n.id}">${n.frase}</p>
            <ul class="claves">${n.claves.map(c => `<li>${c}</li>`).join('')}</ul>
          </div>
        </div>`;
    }
    return el;
  }

  function construir() {
    orientacion = elegirOrientacion();
    disp = DISPOSICIONES[orientacion];
    mundo.querySelectorAll('.nodo, .zona').forEach(e => e.remove());
    capaCables.innerHTML = '';
    nodos.clear();
    cables = [];

    // Zonas (recuadros discontinuos)
    for (const [id, [x1, y1, x2, y2]] of Object.entries(disp.zonas)) {
      const z = document.createElement('div');
      z.className = 'zona';
      z.dataset.zona = id;
      Object.assign(z.style, { left: `${x1}px`, top: `${y1}px`, width: `${x2 - x1}px`, height: `${y2 - y1}px` });
      z.innerHTML = `<span class="cinta cinta-amarilla cinta-zona">${ZONAS[id].cinta}</span><span class="zona-titulo">${ZONAS[id].titulo}</span>`;
      mundo.appendChild(z);
    }

    // Cables
    for (const [de, a, puntos] of disp.cables) {
      padres[a] = de;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', rutaRedondeada(puntos));
      path.setAttribute('class', 'cable');
      path.setAttribute('pathLength', '1'); // para la animación de entrada (dasharray 0→1)
      path.dataset.a = a;
      capaCables.appendChild(path);
      cables.push({ de, a, path, largo: path.getTotalLength() });
    }

    // Paquetes que viajan por los cables (solo si no se pide reducir el movimiento)
    if (!movimientoReducido) {
      cables.forEach((c, i) => {
        const paq = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        paq.setAttribute('class', 'paquete');
        paq.setAttribute('r', '4');
        const viaje = Math.max(1.2, c.largo / 260);  // segundos en recorrer el cable
        const total = viaje + 3 + (i % 4) * 1.3;     // y una pausa, distinta en cada uno
        const fin = (viaje / total).toFixed(3);
        paq.innerHTML = `<animateMotion dur="${total.toFixed(2)}s" begin="${(1.6 + i * 0.37).toFixed(2)}s"
          repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;${fin};1" calcMode="linear"
          path="${c.path.getAttribute('d')}"/>`;
        capaCables.appendChild(paq);
        c.paquete = paq;
      });
    }

    // Nodos
    for (const n of NODOS) {
      const pos = disp.nodos[n.id];
      if (!pos) continue;
      const t = TAMANOS[n.tipo];
      const el = crearTarjeta(n);
      el.style.left = `${pos[0] - t.w / 2}px`;
      el.style.top = `${pos[1] - t.h / 2}px`;
      el.style.setProperty('--orden', profundidad(n.id));
      mundo.appendChild(el);
      nodos.set(n.id, { datos: n, el, x: pos[0], y: pos[1], w: t.w, h: t.h });

      el.addEventListener('pointerenter', () => resaltarRuta(n.id, 'activo'));
      el.addEventListener('pointerleave', () => resaltarRuta(null, 'activo'));
      const boton = el.querySelector('.nodo-boton');
      // Con ratón/dedo abre el gesto (ver sección 7); aquí solo el teclado,
      // que genera un "click" con detail = 0
      boton.addEventListener('click', (e) => { if (e.detail === 0) opciones.alAbrir?.(n.id); });
      boton.addEventListener('focus', () => {
        if (boton.matches(':focus-visible')) asegurarVisible(n.id);
      });
    }

    // Retardos de la animación de entrada: primero el centro, luego hacia fuera
    cables.forEach(c => {
      c.path.style.setProperty('--largo', c.largo);
      c.path.style.setProperty('--orden', profundidad(c.a) - 1);
    });

    limitesMundo = limites();
    construirMinimapa();
  }

  /* ---------- 5. RESALTAR LA RUTA HASTA UN NODO ---------- */
  // Al pasar por "asistente" se iluminan: adrian → proyectos → servidor → asistente
  function resaltarRuta(id, clase) {
    const enRuta = new Set();
    let actual = id;
    while (actual && padres[actual]) { enRuta.add(actual); actual = padres[actual]; }
    cables.forEach(c => {
      c.path.classList.toggle(clase, enRuta.has(c.a));
      c.paquete?.classList.toggle(clase, enRuta.has(c.a));
    });
    mapa.classList.toggle(`hay-${clase}`, enRuta.size > 0);
  }

  /* ---------- 6. CÁMARA ---------- */
  // modo: 'duro' (por defecto, nunca sale de los límites), 'elastico'
  // (mientras arrastras: deja pasarse un poco con resistencia) o 'libre'
  // (solo para la animación de vuelta, que ya va hacia dentro)
  function aplicarCamara(modo = 'duro') {
    if (modo !== 'libre') restringir(modo === 'elastico');
    mundo.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`;
    mundo.style.setProperty('--inv', (1 / cam.s).toFixed(4));

    // Fondo de puntos: se mueve con el mapa para que se note el desplazamiento
    let g = REJILLA * cam.s;
    while (g < 14) g *= 4;
    mapa.style.backgroundSize = `${g}px ${g}px`;
    mapa.style.backgroundPosition = `${cam.x}px ${cam.y}px`;

    // Zoom semántico con histéresis
    const nuevoCerca = cerca ? cam.s >= UMBRAL_CERCA - HISTERESIS : cam.s >= UMBRAL_CERCA;
    if (nuevoCerca !== cerca) {
      cerca = nuevoCerca;
      mapa.classList.toggle('cerca', cerca);
      mapa.classList.toggle('lejos', !cerca);
      if (cerca) nodos.forEach(n => n.el.style.setProperty('--lupa', 1));
      opciones.alCambiarNivel?.(cerca);
    }

    // Los paquetes mantienen un tamaño visible a cualquier zoom
    const r = limitar(3.4 / cam.s, 3, 9).toFixed(2);
    cables.forEach(c => c.paquete?.setAttribute('r', r));

    actualizarMinimapa();
    opciones.alMoverCamara?.(cam.s);
  }

  /* ---------- 6b. LÍMITES DEL MOVIMIENTO ---------- */
  // Zoom mínimo: un poco más lejos que la vista general de ESTA pantalla
  function zoomMinimo() {
    const a = areaUtil(), b = limitesMundo;
    const encaje = Math.min((a.w - 60) / b.w, (a.h - 60) / b.h, ZOOM_GENERAL_MAX);
    return Math.max(ZOOM_MIN, encaje * ZOOM_MIN_RELATIVO);
  }

  // Valores permitidos de cam.x y cam.y con el zoom actual, eje por eje.
  // Se calculan dos posiciones de la cámara (despejando de
  // pantalla = mundo * s + cam):
  //   A → el borde izquierdo del mapa queda a un "hueco" del borde de la vista
  //   B → el borde derecho del mapa queda a un "hueco" del otro borde
  // Si el mapa cabe en la vista, tiene que quedarse entre A y B (dentro);
  // si no cabe, tiene que cubrir la vista (también entre A y B, pero al
  // revés). Por eso basta con ordenarlos con Math.min / Math.max.
  function rangoCamara() {
    const a = areaUtil(), b = limitesMundo, s = cam.s;
    const eje = (inicioVista, tamVista, inicioMapa, tamMapa) => {
      const hueco = tamVista * HUECO_MAX;
      const A = inicioVista + hueco - inicioMapa * s;
      const B = inicioVista + tamVista - hueco - (inicioMapa + tamMapa) * s;
      return [Math.min(A, B), Math.max(A, B)];
    };
    const [xMin, xMax] = eje(a.x, a.w, b.x, b.w);
    const [yMin, yMax] = eje(a.y, a.h, b.y, b.h);
    return { xMin, xMax, yMin, yMax };
  }

  // Efecto goma (como al pasarte de scroll en un móvil): cuanto más
  // tiras, menos se mueve, y nunca pasa de "tope" píxeles
  const goma = (exceso, tope) => (1 - 1 / (exceso * 0.55 / tope + 1)) * tope;

  function restringir(elastico) {
    const r = rangoCamara();
    const a = areaUtil();
    const ajustar = (v, min, max, tope) => {
      if (v < min) return elastico ? min - goma(min - v, tope) : min;
      if (v > max) return elastico ? max + goma(v - max, tope) : max;
      return v;
    };
    cam.x = ajustar(cam.x, r.xMin, r.xMax, a.w * GOMA_MAX);
    cam.y = ajustar(cam.y, r.yMin, r.yMax, a.h * GOMA_MAX);
  }

  // Al soltar fuera de los límites, el mapa vuelve suavemente a su sitio
  function rebotar() {
    const x0 = cam.x, y0 = cam.y;
    restringir(false);                 // calcula dónde debería estar...
    const x1 = cam.x, y1 = cam.y;
    cam.x = x0; cam.y = y0;            // ...y lo devolvemos para animarlo
    if (x0 === x1 && y0 === y1) return;
    if (movimientoReducido) { cam.x = x1; cam.y = y1; aplicarCamara(); return; }

    const t0 = performance.now();
    const paso = (ahora) => {
      const t = Math.min(1, (ahora - t0) / 320);
      const e = 1 - Math.pow(1 - t, 3); // frena al final
      cam.x = x0 + (x1 - x0) * e;
      cam.y = y0 + (y1 - y0) * e;
      aplicarCamara('libre');
      vuelo = t < 1 ? requestAnimationFrame(paso) : null;
    };
    vuelo = requestAnimationFrame(paso);
  }

  // Zoom manteniendo fijo el punto de la pantalla (px, py)
  function zoomEn(px, py, nuevaS) {
    const s = limitar(nuevaS, zoomMinimo(), ZOOM_MAX);
    const wx = (px - cam.x) / cam.s;
    const wy = (py - cam.y) / cam.s;
    cam.s = s;
    cam.x = px - wx * s;
    cam.y = py - wy * s;
    aplicarCamara();
  }

  // Vuelo animado: interpola el punto del mundo que queda en el foco y el
  // zoom en escala logarítmica (así acercarse y alejarse se sienten iguales)
  function volarA(wx, wy, s, duracion = 700) {
    detenerVuelo();
    const a = areaUtil();
    const fx = a.x + a.w / 2, fy = a.y + a.h / 2;
    const s0 = cam.s, s1 = limitar(s, Math.min(zoomMinimo(), s), ZOOM_MAX);
    const w0x = (fx - cam.x) / cam.s, w0y = (fy - cam.y) / cam.s;

    const colocar = (e) => {
      cam.s = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * e);
      const cx = w0x + (wx - w0x) * e, cy = w0y + (wy - w0y) * e;
      cam.x = fx - cx * cam.s;
      cam.y = fy - cy * cam.s;
      aplicarCamara();
    };

    if (movimientoReducido || duracion === 0) { colocar(1); return; }

    const t0 = performance.now();
    const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const paso = (ahora) => {
      const t = Math.min(1, (ahora - t0) / duracion);
      colocar(suavizar(t));
      vuelo = t < 1 ? requestAnimationFrame(paso) : null;
    };
    vuelo = requestAnimationFrame(paso);
  }

  function detenerVuelo() {
    if (vuelo) cancelAnimationFrame(vuelo);
    vuelo = null;
  }

  function limites(ids) {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    const meter = (a, b, c, d) => { x1 = Math.min(x1, a); y1 = Math.min(y1, b); x2 = Math.max(x2, c); y2 = Math.max(y2, d); };
    nodos.forEach((n, id) => {
      if (ids && !ids.includes(id)) return;
      meter(n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2);
    });
    if (!ids) Object.values(disp.zonas).forEach(([a, b, c, d]) => meter(a, b - 30, c, d));
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }

  function encuadrar(r, margen, maxS, duracion) {
    const a = areaUtil();
    const s = Math.min((a.w - margen * 2) / r.w, (a.h - margen * 2) / r.h, maxS);
    volarA(r.x + r.w / 2, r.y + r.h / 2, s, duracion);
  }

  // "Vista general": todo el mapa; si en esta pantalla queda diminuto,
  // solo el primer nivel (el resto sigue ahí, a un arrastre)
  function vistaGeneral(duracion = 700) {
    const a = areaUtil();
    const todo = limites();
    const sTodo = Math.min((a.w - 60) / todo.w, (a.h - 60) / todo.h);
    if (sTodo >= 0.4) {
      encuadrar(todo, 30, ZOOM_GENERAL_MAX, duracion);
    } else {
      const primerNivel = NODOS.filter(n => n.tipo === 'centro' || n.tipo === 'principal').map(n => n.id);
      encuadrar(limites(primerNivel), 16, ZOOM_GENERAL_MAX, duracion);
    }
  }

  function enfocarNodo(id, duracion = 750) {
    const n = nodos.get(id);
    if (!n) return;
    const a = areaUtil();
    const s = Math.min((a.w - 60) / n.w, (a.h - 60) / n.h, n.datos.tipo === 'centro' ? 1.15 : 1.05);
    volarA(n.x, n.y, Math.max(s, UMBRAL_CERCA + 0.02), duracion);
  }

  function asegurarVisible(id) {
    const n = nodos.get(id);
    const a = areaUtil();
    const sx = n.x * cam.s + cam.x, sy = n.y * cam.s + cam.y;
    const dentro = sx > a.x + 40 && sx < a.x + a.w - 40 && sy > a.y + 40 && sy < a.y + a.h - 40;
    if (!dentro || !cerca) volarA(n.x, n.y, Math.max(cam.s, UMBRAL_CERCA + 0.05), 450);
  }

  /* ---------- 7. GESTOS: arrastrar, rueda, pellizco ---------- */
  const punteros = new Map();
  let gesto = null;

  function iniciarGestos() {
    mapa.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('a, button:not(.nodo-boton)')) return; // otros botones y enlaces funcionan normal
      detenerVuelo();
      mapa.setPointerCapture(e.pointerId);
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (punteros.size === 1) {
        gesto = { tipo: 'arrastre', x0: e.clientX, y0: e.clientY, cx: cam.x, cy: cam.y,
                  movido: false, nodo: e.target.closest('.nodo') };
      } else if (punteros.size === 2) {
        const [p, q] = [...punteros.values()];
        gesto = { tipo: 'pellizco', d0: Math.hypot(p.x - q.x, p.y - q.y), s0: cam.s,
                  mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2, cx: cam.x, cy: cam.y, movido: true };
      }
    });

    mapa.addEventListener('pointermove', (e) => {
      if (!punteros.has(e.pointerId)) {
        if (e.pointerType === 'mouse') pedirLupa(e.clientX, e.clientY);
        return;
      }
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (gesto?.tipo === 'arrastre') {
        const dx = e.clientX - gesto.x0, dy = e.clientY - gesto.y0;
        // Umbral: un movimiento diminuto sigue siendo un clic, no un arrastre
        if (!gesto.movido && Math.hypot(dx, dy) > 5) {
          gesto.movido = true;
          mapa.classList.add('arrastrando');
        }
        if (gesto.movido) {
          cam.x = gesto.cx + dx;
          cam.y = gesto.cy + dy;
          aplicarCamara('elastico');
        }
      } else if (gesto?.tipo === 'pellizco' && punteros.size >= 2) {
        const [p, q] = [...punteros.values()];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        const s = limitar(gesto.s0 * d / gesto.d0, zoomMinimo(), ZOOM_MAX);
        const wx = (gesto.mx - gesto.cx) / gesto.s0, wy = (gesto.my - gesto.cy) / gesto.s0;
        cam.s = s;
        cam.x = mx - wx * s;
        cam.y = my - wy * s;
        aplicarCamara('elastico');
      }
    });

    const soltar = (e) => {
      if (!punteros.has(e.pointerId)) return;
      punteros.delete(e.pointerId);
      if (gesto?.tipo === 'arrastre' && !gesto.movido && gesto.nodo && e.type === 'pointerup') {
        opciones.alAbrir?.(gesto.nodo.dataset.id);
      }
      if (punteros.size === 1) {
        // De pellizco a arrastre con el dedo que queda, sin saltos
        const [p] = [...punteros.values()];
        gesto = { tipo: 'arrastre', x0: p.x, y0: p.y, cx: cam.x, cy: cam.y, movido: true, nodo: null };
      } else if (punteros.size === 0) {
        if (gesto?.movido) rebotar();
        gesto = null;
        mapa.classList.remove('arrastrando');
      }
    };
    mapa.addEventListener('pointerup', soltar);
    mapa.addEventListener('pointercancel', soltar);

    mapa.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && !punteros.size) pedirLupa(-9999, -9999);
    });

    // Rueda: ratón = zoom; trackpad = desplazar (y pellizco del trackpad = zoom)
    mapa.addEventListener('wheel', (e) => {
      e.preventDefault();
      detenerVuelo();
      const esRaton = e.deltaMode === 1 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 40 && Number.isInteger(e.deltaY));
      if (e.ctrlKey || esRaton) {
        const f = e.deltaMode === 1 ? 0.06 : e.ctrlKey ? 0.012 : 0.0018;
        zoomEn(e.clientX, e.clientY, cam.s * Math.exp(-e.deltaY * f));
      } else {
        cam.x -= e.deltaX;
        cam.y -= e.deltaY;
        aplicarCamara();
      }
    }, { passive: false });

    mapa.addEventListener('dblclick', (e) => {
      if (e.target.closest('.nodo, a, button')) return;
      zoomSuave(e.clientX, e.clientY, 1.8);
    });
  }

  // Zoom animado hacia un punto de la pantalla (botones +/− y doble clic)
  function zoomSuave(px, py, factor) {
    const s = limitar(cam.s * factor, zoomMinimo(), ZOOM_MAX);
    const a = areaUtil();
    const fx = a.x + a.w / 2, fy = a.y + a.h / 2;
    // Punto del mundo bajo (px, py) que tiene que seguir bajo (px, py) al terminar
    const wx = (px - cam.x) / cam.s, wy = (py - cam.y) / cam.s;
    const cx = wx - (px - fx) / s, cy = wy - (py - fy) / s;
    volarA(cx, cy, s, 300);
  }

  /* ---------- 8. EFECTO LUPA (dock de macOS) ---------- */
  // El mismo efecto de la web de fotos, pero ahora con pan/zoom: la
  // distancia se mide en píxeles de PANTALLA, así que convertimos la
  // posición de cada nodo (mundo) a pantalla antes de compararla.
  let lupaX = -9999, lupaY = -9999, lupaPendiente = false;

  function pedirLupa(x, y) {
    lupaX = x; lupaY = y;
    if (cerca || lupaPendiente || movimientoReducido) return;
    lupaPendiente = true;
    requestAnimationFrame(() => {
      lupaPendiente = false;
      if (cerca) return;
      nodos.forEach((n) => {
        if (n.datos.tipo === 'hijo' || n.datos.tipo === 'host') return;
        const sx = n.x * cam.s + cam.x, sy = n.y * cam.s + cam.y;
        const d = Math.hypot(sx - lupaX, sy - lupaY);
        const k = d < LUPA_RADIO ? 1 + (1 - d / LUPA_RADIO) * LUPA_MAX : 1;
        n.el.style.setProperty('--lupa', k.toFixed(3));
      });
    });
  }

  /* ---------- 9. MINIMAPA ---------- */
  function construirMinimapa() {
    const r = limites();
    const m = 60;
    minimapa.setAttribute('viewBox', `${r.x - m} ${r.y - m} ${r.w + m * 2} ${r.h + m * 2}`);
    let s = '';
    Object.values(disp.zonas).forEach(([a, b, c, d]) => {
      s += `<rect class="mini-zona" x="${a}" y="${b}" width="${c - a}" height="${d - b}" rx="10"/>`;
    });
    cables.forEach(c => { s += `<path class="mini-cable" d="${c.path.getAttribute('d')}"/>`; });
    nodos.forEach((n) => {
      s += `<rect class="mini-nodo mini-${n.datos.tipo}" x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="8"/>`;
    });
    s += `<rect class="mini-vista" x="0" y="0" width="0" height="0" rx="12"/>`;
    minimapa.innerHTML = s;
    miniVista = minimapa.querySelector('.mini-vista');

    const irA = (e) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(minimapa.getScreenCTM().inverse());
      const a = areaUtil();
      cam.x = a.x + a.w / 2 - p.x * cam.s;
      cam.y = a.y + a.h / 2 - p.y * cam.s;
      aplicarCamara();
    };
    minimapa.onpointerdown = (e) => {
      e.stopPropagation();
      detenerVuelo();
      minimapa.setPointerCapture(e.pointerId);
      irA(e);
      minimapa.onpointermove = (ev) => irA(ev);
    };
    minimapa.onpointerup = () => { minimapa.onpointermove = null; };
  }

  function actualizarMinimapa() {
    if (!miniVista) return;
    const x = -cam.x / cam.s, y = -cam.y / cam.s;
    miniVista.setAttribute('x', x);
    miniVista.setAttribute('y', y);
    miniVista.setAttribute('width', innerWidth / cam.s);
    miniVista.setAttribute('height', innerHeight / cam.s);
  }

  /* ---------- 10. API PÚBLICA ---------- */
  function iniciar(opc) {
    opciones = opc;
    mapa = document.getElementById('mapa');
    mundo = document.getElementById('mundo');
    capaCables = document.getElementById('cables');
    minimapa = document.getElementById('minimapa');

    construir();
    mapa.classList.add('lejos');
    iniciarGestos();
    vistaGeneral(0);

    if (!movimientoReducido) {
      mapa.classList.add('arrancando');
      setTimeout(() => mapa.classList.remove('arrancando'), 2600);
    }

    // Al girar el móvil o redimensionar mucho, cambia la disposición
    let espera;
    addEventListener('resize', () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        if (elegirOrientacion() !== orientacion) {
          construir();
          if (seleccionado) marcarSeleccionado(seleccionado);
          vistaGeneral(0);
        } else {
          aplicarCamara();
        }
      }, 150);
    });
  }

  function marcarSeleccionado(id) {
    seleccionado = id;
    nodos.forEach((n, nid) => n.el.classList.toggle('seleccionado', nid === id));
    resaltarRuta(id, 'seleccionado');
  }

  return {
    iniciar,
    vistaGeneral,
    enfocarNodo,
    marcarSeleccionado,
    zoomCentro: (factor) => {
      const a = areaUtil();
      zoomSuave(a.x + a.w / 2, a.y + a.h / 2, factor);
    },
    moverTeclado: (dx, dy) => { detenerVuelo(); cam.x += dx; cam.y += dy; aplicarCamara(); },
    setPanelAbierto: (v) => { panelAbierto = v; },
    elementoNodo: (id) => nodos.get(id)?.el.querySelector('.nodo-boton'),
    get zoom() { return cam.s; }
  };
})();
