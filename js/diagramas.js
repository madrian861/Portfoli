/* ============================================================
   DIAGRAMAS (SVG dibujado a mano)
   ============================================================
   Cada función devuelve un <svg> como texto. Los colores salen de
   variables CSS (clases d-*), así que cambian solos con el tema
   claro/oscuro. Los <marker> llevan un id distinto por diagrama
   para no chocar entre sí.
*/
const DIAGRAMAS = {

  /* ---------- Rack del coworking (ilustrativo) ---------- */
  rack() {
    const U = 22;            // altura de una unidad de rack
    const X = 30, W = 230;   // posición y ancho del frontal
    let y = 26;
    const piezas = [];

    // Fila de puertos pequeña (patch panel o switch)
    const puertos = (yy, n, x0, paso, clase) => {
      let s = '';
      for (let i = 0; i < n; i++) {
        s += `<rect class="${clase}" x="${x0 + i * paso}" y="${yy + 8}" width="6" height="6" rx="1"/>`;
      }
      return s;
    };

    const unidad = (nombre, dibujo, alto = 1) => {
      const h = U * alto - 3;
      piezas.push({ nombre, y: y + h / 2 });
      const s = `<rect class="d-equipo" x="${X}" y="${y}" width="${W}" height="${h}" rx="2"/>` + dibujo(y, h);
      y += U * alto;
      return s;
    };

    let cuerpo = '';
    cuerpo += unidad('Patch panel', (yy) => puertos(yy, 24, X + 12, 8.6, 'd-puerto'));
    cuerpo += unidad('Pasacables', (yy) => `<line class="d-suave" x1="${X + 10}" y1="${yy + 9.5}" x2="${X + W - 10}" y2="${yy + 9.5}"/>`
      + [0, 1, 2, 3, 4].map(i => `<circle class="d-suave-relleno" cx="${X + 30 + i * 42}" cy="${yy + 9.5}" r="4"/>`).join(''));
    cuerpo += unidad('Switch', (yy) => puertos(yy, 24, X + 12, 8.6, 'd-puerto-activo')
      + `<circle class="d-led" cx="${X + W - 14}" cy="${yy + 6}" r="2.2"/>`);
    cuerpo += unidad('Patch panel', (yy) => puertos(yy, 24, X + 12, 8.6, 'd-puerto'));
    cuerpo += unidad('Switch', (yy) => puertos(yy, 24, X + 12, 8.6, 'd-puerto-activo')
      + `<circle class="d-led" cx="${X + W - 14}" cy="${yy + 6}" r="2.2"/>`);
    y += 8;
    cuerpo += unidad('Router', (yy) => puertos(yy, 4, X + 150, 11, 'd-puerto-activo')
      + `<circle class="d-led" cx="${X + 16}" cy="${yy + 10}" r="2.2"/>`);
    cuerpo += unidad('Firewall', (yy) => puertos(yy, 6, X + 140, 11, 'd-puerto-activo')
      + `<circle class="d-led" cx="${X + 16}" cy="${yy + 10}" r="2.2"/>`);
    y += 8;
    cuerpo += unidad('Servidor', (yy, h) =>
      [0, 1, 2, 3].map(i => `<rect class="d-suave-relleno" x="${X + 14 + i * 34}" y="${yy + 8}" width="28" height="${h - 16}" rx="2"/>`).join('')
      + `<circle class="d-led" cx="${X + W - 16}" cy="${yy + h / 2}" r="2.4"/>`, 2);

    // Latiguillos (patch cords) entre el primer patch panel y el primer switch
    let latiguillos = '';
    for (let i = 0; i < 8; i++) {
      const px = X + 15 + i * 3 * 8.6;
      latiguillos += `<path class="d-latiguillo" d="M${px} ${26 + 14} C ${px} ${26 + 40}, ${px} ${26 + 30}, ${px} ${26 + 2 * U + 8}"/>`;
    }

    // Etiquetas a la derecha, como cintas
    const etiquetas = piezas.map(p => `
      <line class="d-guia" x1="${X + W + 4}" y1="${p.y}" x2="${X + W + 26}" y2="${p.y}"/>
      <rect class="d-cinta" x="${X + W + 26}" y="${p.y - 9}" width="${p.nombre.length * 7 + 14}" height="18" rx="1.5"/>
      <text class="d-texto-cinta" x="${X + W + 33}" y="${p.y + 4}">${p.nombre}</text>`).join('');

    const alto = y + 22;
    return `<svg viewBox="0 0 400 ${alto}" role="img" aria-label="Esquema de un rack con patch panels, pasacables, switches, router, firewall y servidor">
      <rect class="d-marco" x="${X - 12}" y="14" width="${W + 24}" height="${alto - 28}" rx="3"/>
      ${cuerpo}${latiguillos}${etiquetas}
    </svg>`;
  },

  /* ---------- Esquema del homelab ---------- */
  homelab() {
    const caja = (x, y, w, h, texto, clase = 'd-caja') =>
      `<rect class="${clase}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>
       <text class="d-texto" x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle">${texto}</text>`;

    const cts = ['alertas 1', 'alertas 2', 'uptime-kuma', 'couchdb', 'livesync + asistente'];
    const contenedores = cts.map((t, i) =>
      caja(232, 92 + i * 34, 160, 26, t, 'd-caja-ct')).join('');

    const dispositivos = ['PC', 'Portátil', 'Móvil'].map((t, i) =>
      caja(10, 120 + i * 50, 74, 30, t)).join('');

    const tuneles = [0, 1, 2].map(i =>
      `<path class="d-tunel" d="M84 ${135 + i * 50} C 150 ${135 + i * 50}, 160 170, 216 170"/>`).join('');

    return `<svg viewBox="0 0 410 290" role="img" aria-label="Esquema del homelab: los dispositivos llegan al servidor Proxmox por un túnel cifrado de Tailscale; el router no tiene puertos abiertos">
      <defs><marker id="fl-home" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="d-punta" d="M0 0 L10 5 L0 10z"/></marker></defs>
      ${caja(10, 14, 84, 30, 'Internet')}
      <line class="d-flecha" x1="94" y1="29" x2="146" y2="29" marker-end="url(#fl-home)"/>
      ${caja(150, 14, 84, 30, 'Router')}
      <line class="d-bloqueo" x1="234" y1="29" x2="286" y2="29"/>
      <path class="d-cruz" d="M252 21 l16 16 M268 21 l-16 16"/>
      <text class="d-nota" x="298" y="33">0 puertos abiertos</text>
      <rect class="d-host" x="216" y="62" width="186" height="216" rx="6"/>
      <text class="d-texto-fuerte" x="232" y="82">Proxmox VE</text>
      ${contenedores}
      ${dispositivos}
      ${tuneles}
      <text class="d-nota" x="96" y="108">Tailscale (túnel cifrado)</text>
    </svg>`;
  },

  /* ---------- Flujo del asistente ---------- */
  asistente() {
    const caja = (x, y, w, h, l1, l2, clase = 'd-caja') =>
      `<rect class="${clase}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>
       <text class="d-texto${l2 ? '-fuerte' : ''}" x="${x + w / 2}" y="${y + (l2 ? h / 2 - 2 : h / 2 + 4)}" text-anchor="middle">${l1}</text>
       ${l2 ? `<text class="d-nota" x="${x + w / 2}" y="${y + h / 2 + 13}" text-anchor="middle">${l2}</text>` : ''}`;
    const fl = (d, etiqueta, ex, ey) =>
      `<path class="d-flecha" d="${d}" marker-end="url(#fl-asis)"/>` +
      (etiqueta ? `<text class="d-nota" x="${ex}" y="${ey}" text-anchor="middle">${etiqueta}</text>` : '');

    return `<svg viewBox="0 0 410 250" role="img" aria-label="Flujo del asistente: un mensaje de Telegram llega al asistente, la IA en la nube decide qué hacer, el asistente busca en local y escribe en las notas, que se guardan en git y se sincronizan con mis dispositivos">
      <defs><marker id="fl-asis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="d-punta" d="M0 0 L10 5 L0 10z"/></marker></defs>
      ${caja(6, 18, 88, 44, 'Telegram', 'mi mensaje')}
      ${caja(146, 18, 118, 44, 'Asistente', 'Python, ejecuta', 'd-caja-ct')}
      ${caja(316, 18, 88, 44, 'IA en la nube', 'decide')}
      ${fl('M94 40 L144 40')}
      ${fl('M264 34 L314 34')}
      ${fl('M316 48 L266 48')}
      ${caja(6, 112, 118, 44, 'Búsqueda local', 'embeddings + SQLite')}
      ${caja(146, 190, 118, 44, 'Mis notas', 'Obsidian')}
      ${caja(6, 190, 108, 44, 'Historial git', 'para deshacer')}
      ${caja(316, 190, 88, 44, 'Dispositivos', 'PC, portátil, móvil')}
      ${fl('M180 62 L110 110')}
      ${fl('M205 62 L205 188', 'escribe', 228, 130)}
      ${fl('M146 212 L116 212')}
      ${fl('M264 212 L314 212', 'LiveSync', 289, 204)}
    </svg>`;
  }
};
