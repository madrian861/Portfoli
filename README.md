# Portfolio de Adrian Malai

Portfolio profesional con forma de **mapa de red**: un lienzo con pan + zoom en el que cada sección es un nodo conectado por cables. El movimiento es libre pero con límites suaves: el mapa nunca deja más de un 35 % de pantalla vacía por un lado, y si tiras más, hace de goma y vuelve a su sitio. Práctica de IPO II (ASIX, La Salle Gràcia).

## La idea: divulgación progresiva con zoom

El contenido se descubre en tres niveles, para no enseñarlo todo de golpe (menos carga cognitiva):

| Nivel | Qué se ve | Cómo se llega |
|---|---|---|
| 1. Vista general | Solo el nombre de cada nodo y su etiqueta | Al entrar, o con «Vista general» / tecla `0` |
| 2. De cerca | Una frase y tres datos clave por nodo | Rueda del ratón, pellizco o botones `+` / `−` |
| 3. Detalle | Panel lateral con secciones plegables y diagramas | Clic (o Enter) en un nodo |

Ayudas para no perderse: minimapa, botón «Vista general», miga de pan y botones Anterior / Siguiente en el panel, ruta del cable resaltada hasta el nodo abierto, y una **vista CV** lineal (imprimible en A4) para quien tenga prisa.

## Estructura

```
index.html          estructura de la página
css/estilos.css     estilos (tema claro/oscuro, móvil, impresión)
js/contenido.js     ← TODOS LOS TEXTOS. Es el único archivo que hay que tocar para cambiar contenido
js/diagramas.js     diagramas SVG (rack, homelab, asistente)
js/lienzo.js        motor del mapa: cámara, pan/zoom, zoom semántico, minimapa, efecto lupa
js/interfaz.js      panel de detalle, vista CV, tema, teclado y enlaces con #
img/adrian.jpg      foto
fonts/              Atkinson Hyperlegible Next y Mono (licencia SIL OFL, ver OFL.txt)
favicon.svg
```

Sin dependencias, sin `npm install` y sin paso de compilación: HTML, CSS y JavaScript sin frameworks.

## Probarlo en local

Doble clic en `index.html` funciona. Si prefieres un servidor (más parecido a Vercel):

```bash
python3 -m http.server 8000
# y abre http://localhost:8000
```

## Publicarlo en Vercel

1. Sube esta carpeta a un repositorio de GitHub (con `index.html` en la raíz del repo).
2. En [vercel.com](https://vercel.com) → **Add New… → Project** → importa el repositorio.
3. *Framework Preset*: **Other**. Deja vacíos *Build Command* y *Output Directory*.
4. **Deploy**. Cada `git push` a la rama principal vuelve a publicar solo.

## Enlaces directos

Cada nodo tiene su propia dirección: `/#experiencia`, `/#coworking`, `/#asistente`, `/#cv`… Útil para mandar a alguien directamente a un proyecto.

## Teclado

| Tecla | Acción |
|---|---|
| `Tab` / `Enter` | Recorrer los nodos / abrir el seleccionado |
| Flechas | Mover el mapa |
| `+` / `−` | Acercar / alejar |
| `0` | Vista general |
| `Esc` | Cerrar el panel o la vista CV |

## Accesibilidad

- Tipografía Atkinson Hyperlegible, diseñada para leerse con facilidad.
- Cada nodo es un `<button>` real: se recorre con Tab y lo anuncia un lector de pantalla.
- Secciones plegables con `<details>` nativo.
- Contraste comprobado con axe (sin incidencias) en tema claro y oscuro.
- Respeta «reducir movimiento» del sistema: sin animaciones ni paquetes en los cables.
