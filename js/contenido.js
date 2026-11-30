/* ============================================================
   CONTENIDO DEL PORTFOLIO
   ============================================================
   Este es el único archivo que tienes que tocar para cambiar textos.
   El mapa, los paneles y la vista CV se generan a partir de aquí.

   - DATOS: tu información "de CV" (la usa la vista CV y algunos paneles).
   - NODOS: cada caja del mapa. Cada nodo tiene tres niveles de detalle
     (divulgación progresiva):
       1. cinta   → la etiqueta que se ve de lejos (como un nombre de host)
       2. frase + claves → lo que se lee al acercarte
       3. secciones → el panel que se abre al hacer clic (plegables)

   En los textos puedes usar HTML sencillo (<strong>, <em>, <a>).
*/

const DATOS = {
  nombre: 'Adrian Malai',
  titulo: 'Técnico de sistemas y redes',
  lugar: 'Barcelona',
  email: 'Adrian_Malai2004@hotmail.com',
  linkedin: 'https://www.linkedin.com/in/adrian-malai',
  github: 'https://github.com/madrian861',
  foto: 'img/adrian.jpg',

  // Frase corta para la tarjeta central del mapa
  lema: 'Monto redes, mantengo sistemas y automatizo lo que se repite.',

  // Resumen para el panel "Sobre mí" y el perfil del CV
  resumen: 'Monto redes, mantengo sistemas y automatizo lo que se repite. Trabajo en OpenTech y estudio 2.º de ASIX.',

  // "Sobre mí" (sigue la estructura del elevator pitch: quién soy,
  // experiencia y logros, qué aporto, qué busco)
  sobreMi: [
    'Soy Adrian, técnico de sistemas y redes en <strong>OpenTech Services &amp; Solutions</strong>, una empresa pequeña de Barcelona que da soluciones informáticas a otras empresas. Lo compagino con 2.º de ASIX en La Salle Gràcia.',
    'Entré en junio de 2026 en prácticas y, al terminarlas, me contrataron como fijo. Mi proyecto más grande ha sido montar de cero <strong>la red de un coworking</strong>: el rack, la electrónica de red, el servidor y el etiquetado de todo el edificio. También he creado bases de datos que hoy usan webs de clientes y un script en Python de envío masivo de correo.',
    'En casa tengo un <strong>homelab con Proxmox</strong> que funciona día y noche. Ahí pruebo lo que todavía no me toca en el trabajo: contenedores, VPN, monitorización y hasta un asistente con IA. Y de enseñar judo a niños y adultos me llevo saber explicar las cosas con calma a quien tengo delante.'
  ],
  objetivo: 'Quiero seguir creciendo en sistemas y redes en un equipo donde pueda aportar desde el primer día y aprender de gente con más experiencia.',

  experiencia: [
    {
      puesto: 'Técnico de sistemas y redes',
      empresa: 'OpenTech Services & Solutions',
      cuando: 'Jun 2026 – actualidad',
      nota: 'Entré en prácticas y me contrataron como fijo.',
      puntos: [
        'Instalación completa de la red de un coworking: rack, patch panels, switches, router, firewall y servidor, y etiquetado de todo el edificio.',
        'Bases de datos que se usan en producción en webs de clientes.',
        'Script en Python para el envío masivo de correo de una empresa cliente.',
        'Soporte informático a empresas clientes.'
      ]
    },
    {
      puesto: 'Recepcionista',
      empresa: 'Casa Llimona Hotel Boutique',
      cuando: '2024',
      puntos: ['Gestión de reservas y atención a clientes por teléfono y correo.']
    },
    {
      puesto: 'Profesor de judo',
      empresa: 'Escuela Closa',
      cuando: '2023 – 2026',
      puntos: [
        'Clases a grupos de distintos niveles, de niños a adultos.',
        'Alumnos míos han sido campeones de Catalunya en varias ocasiones.'
      ]
    },
    {
      puesto: 'Explainer, programa de divulgación científica',
      empresa: 'CosmoCaixa',
      cuando: '2022',
      puntos: ['Divulgación científica con los visitantes del museo.']
    }
  ],

  formacion: [
    {
      titulo: 'CFGS Administración de Sistemas Informáticos en Red (ASIX)',
      centro: 'La Salle Gràcia',
      cuando: '2025 – 2027',
      nota: 'En curso: 2.º curso.',
      puntos: [
        'Windows Server: Active Directory y GPO',
        'PowerShell',
        'Redes con temario CCNA: rutas estáticas, RIP, OSPF e IPv6'
      ]
    },
    {
      titulo: 'Bachillerato',
      centro: 'La Salle Congrès',
      cuando: '2020 – 2022'
    },
    {
      titulo: 'Dual Diploma',
      centro: 'La Salle Congrès con Academica',
      cuando: '2020 – 2022',
      nota: 'Título de secundaria de EE. UU. cursado a la vez que el bachillerato.'
    }
  ],

  idiomas: [
    { idioma: 'Rumano', nivel: 'Nativo' },
    { idioma: 'Castellano', nivel: 'Nativo' },
    { idioma: 'Catalán', nivel: 'Nativo' },
    { idioma: 'Inglés', nivel: 'B2 (título de 2026) y experiencia usándolo en el trabajo' }
  ],

  // Agrupadas por DÓNDE las he usado, en vez de barras de porcentaje
  habilidades: [
    {
      grupo: 'En el trabajo',
      nota: 'Hecho para clientes reales.',
      items: ['Cableado estructurado y montaje de rack', 'Switches, router y firewall', 'Etiquetado de la red', 'Bases de datos SQL', 'Python para automatizar', 'Soporte a usuarios y empresas']
    },
    {
      grupo: 'En mi homelab',
      nota: 'Funcionando en casa las 24 horas.',
      items: ['Proxmox VE', 'Contenedores LXC', 'Docker y Docker Compose', 'Linux (Debian y Ubuntu)', 'systemd', 'Tailscale (VPN)', 'CouchDB', 'Git y Bash', 'Uptime Kuma (básico)']
    },
    {
      grupo: 'En clase',
      nota: 'Practicado en ASIX.',
      items: ['Active Directory', 'GPO', 'PowerShell', 'Cisco: rutas estáticas, RIP y OSPF']
    },
    {
      grupo: 'Por mi cuenta',
      nota: 'Aprendiendo con proyectos propios.',
      items: ['HTML y CSS', 'JavaScript', 'Node.js', 'APIs de IA y búsqueda semántica']
    }
  ],

  // Habilidades personales con su prueba (lo que pide una entrevista)
  personales: [
    { nombre: 'Adaptabilidad', prueba: 'Me integro rápido en equipos y formas de trabajar distintas: he pasado por la recepción de un hotel, un tatami y una empresa pequeña donde cada día toca algo diferente.' },
    { nombre: 'Comunicación', prueba: 'Años explicando judo a niños y adultos, y ciencia a los visitantes de CosmoCaixa. Sé adaptar una explicación a quien la escucha.' },
    { nombre: 'Liderazgo', prueba: 'He dirigido grupos de judo de varios niveles; alumnos míos han sido campeones de Catalunya.' },
    { nombre: 'Autonomía', prueba: 'Mi homelab lo he montado y documentado por mi cuenta, desde un portátil reciclado hasta un asistente con IA.' },
    { nombre: 'Sentido crítico', prueba: 'Tras dos semanas usando mi asistente, apunté lo que fallaba y rehice el plan en lugar de añadir parches.' }
  ],

  intereses: [
    { nombre: 'Judo', texto: 'Cinturón marrón. Además de entrenar, di clases de 2023 a 2026.' },
    { nombre: 'Fotografía analógica', texto: 'Fotografío en carrete y estoy programando una web propia para mis fotos.' }
  ]
};

/* ------------------------------------------------------------
   NODOS DEL MAPA
   ------------------------------------------------------------
   El orden de esta lista es el del recorrido con Tab y con los
   botones Anterior / Siguiente del panel.

   id      → identificador (también se usa en la URL: tu-web/#id)
   tipo    → 'centro' | 'principal' | 'hijo' | 'host'
   zona    → solo para los hijos: en qué recuadro discontinuo van
   estado  → LED de la tarjeta: { color: 'verde' | 'ambar', texto }
   secciones → tipos: 'texto', 'lista', 'trayectoria', 'formacion',
               'habilidades', 'personales', 'incidentes', 'diagrama',
               'contacto', 'proyectos'
*/
const NODOS = [
  {
    id: 'adrian',
    tipo: 'centro',
    cinta: 'adrian-malai',
    titulo: 'Sobre mí',
    estado: { color: 'verde', texto: 'en OpenTech' },
    secciones: [
      { tipo: 'texto', titulo: 'En corto', abierta: true, parrafos: DATOS.sobreMi },
      { tipo: 'texto', titulo: 'Lo que busco', abierta: true, parrafos: [DATOS.objetivo] },
      { tipo: 'contacto', titulo: 'Contacto', abierta: false }
    ]
  },
  {
    id: 'experiencia',
    tipo: 'principal',
    cinta: 'experiencia',
    titulo: 'Experiencia',
    estado: { color: 'verde', texto: 'en activo' },
    frase: 'Desde junio de 2026 en OpenTech: entré en prácticas y me quedé.',
    claves: ['Red completa de un coworking', 'Bases de datos para clientes', 'Antes: hotel, judo y CosmoCaixa'],
    secciones: [
      { tipo: 'trayectoria', titulo: 'Trayectoria', abierta: true }
    ]
  },
  {
    id: 'proyectos',
    tipo: 'principal',
    cinta: 'proyectos',
    titulo: 'Proyectos',
    frase: 'Uno de trabajo y uno propio que funciona 24/7 en casa.',
    claves: ['Red de un coworking', 'Homelab con Proxmox', 'Problemas reales resueltos'],
    secciones: [
      { tipo: 'proyectos', titulo: 'Todos los proyectos', abierta: true }
    ]
  },
  {
    id: 'coworking',
    tipo: 'hijo',
    zona: 'opentech',
    cinta: 'coworking',
    titulo: 'Red de un coworking',
    estado: { color: 'verde', texto: 'en producción' },
    frase: 'Mi proyecto más grande en OpenTech.',
    claves: ['Rack montado de cero', 'Red, firewall y servidor', 'Todo el edificio etiquetado'],
    secciones: [
      { tipo: 'lista', titulo: 'Qué hice', abierta: true, items: [
        'Montar el rack completo: patch panels, switches, router, firewall y el servidor.',
        'Etiquetar todo el edificio con una nomenclatura que indica la posición de cada punto de red en el rack.'
      ] },
      { tipo: 'diagrama', titulo: 'Cómo es un rack así', abierta: true, nombre: 'rack',
        pie: 'Esquema ilustrativo de los elementos que monté, no es el rack real.' },
      { tipo: 'texto', titulo: 'Por qué importa el etiquetado', abierta: false, parrafos: [
        'Si un puesto se queda sin red, la etiqueta de su toma dice a qué puerto del patch panel va, y de ahí a qué puerto del switch. No hay que seguir cables ni adivinar: cualquiera del equipo puede encontrar el problema en poco tiempo.'
      ] }
    ]
  },
  {
    id: 'servidor',
    tipo: 'host',
    zona: 'homelab',
    cinta: 'proxmox',
    titulo: 'Servidor del homelab',
    estado: { color: 'verde', texto: '24/7' },
    frase: 'Un portátil reciclado con Proxmox VE: su batería hace de SAI.',
    claves: ['5 contenedores LXC encendidos 24/7', 'Acceso remoto por VPN, sin abrir puertos', 'Documentado para reconstruirlo'],
    secciones: [
      { tipo: 'texto', titulo: 'Qué es', abierta: true, parrafos: [
        'Un portátil antiguo convertido en servidor con <strong>Proxmox VE</strong>. Aloja cinco contenedores LXC con servicios que uso a diario. Su batería hace de SAI improvisado cuando se va la luz.'
      ] },
      { tipo: 'diagrama', titulo: 'Esquema', abierta: true, nombre: 'homelab',
        pie: 'Desde fuera de casa solo se llega a través de la VPN.' },
      { tipo: 'lista', titulo: 'Qué corre en él', abierta: false, items: [
        'Dos bots de alertas de precios, en Docker.',
        'Monitorización con Uptime Kuma, de momento con una configuración básica.',
        'CouchDB, el servidor de sincronización de mis notas.',
        'El cliente de sincronización y el asistente personal con IA.'
      ] },
      { tipo: 'lista', titulo: 'Decisiones que tomé', abierta: false, items: [
        '<strong>Ningún puerto abierto en el router.</strong> El acceso remoto va por Tailscale, una VPN de malla.',
        'Los contenedores con datos sensibles, sin privilegios.',
        'DNS fijo para que los contenedores no dependan de la VPN (lo aprendí en un corte de luz).',
        'Las contraseñas y tokens nunca aparecen en pantalla ni en el código: se piden ocultos y viven en archivos con permisos restringidos.',
        'Todo documentado en un README para poder reconstruirlo desde cero.'
      ] },
      { tipo: 'lista', titulo: 'Lo siguiente', abierta: false, items: [
        'Copias de seguridad programadas y cifradas, con una restauración de prueba.',
        'Completar los monitores de Uptime Kuma.'
      ] }
    ]
  },
  {
    id: 'notas',
    tipo: 'hijo',
    zona: 'homelab',
    cinta: 'livesync',
    titulo: 'Notas sincronizadas y cifradas',
    frase: 'Mi alternativa gratuita a Obsidian Sync.',
    claves: ['Obsidian + LiveSync + CouchDB', 'Cifrado de extremo a extremo', 'Sin pagar ni ceder mis datos'],
    secciones: [
      { tipo: 'texto', titulo: 'Qué es', abierta: true, parrafos: [
        'Sincronizo mis notas de Obsidian entre mis dispositivos con un servidor propio. Viajan cifradas: el servidor guarda datos que él mismo no puede leer.'
      ] },
      { tipo: 'texto', titulo: 'Por qué esta solución', abierta: false, parrafos: [
        'Descarté Obsidian Sync (de pago), Syncthing (sin cliente oficial para iPhone) y una versión web de Obsidian sin autenticación. Self-hosted LiveSync con CouchDB cumplía todo: gratis, cifrado y con app en el móvil.'
      ] },
      { tipo: 'lista', titulo: 'Cómo lo monté', abierta: false, items: [
        'CouchDB en Docker, dentro de un contenedor LXC.',
        'Publicado solo dentro de mi VPN y con HTTPS, mediante Tailscale Serve.',
        'Un cliente sin interfaz en el servidor, compilado desde el código fuente, que mantiene una copia de las notas para el asistente.',
        'Una carpeta privada que queda fuera de todo lo que procesa la IA.'
      ] },
      { tipo: 'lista', titulo: 'Lo que aprendí', abierta: false, items: [
        'El cliente y el formato de la base de datos van de la mano: si actualizas uno, actualizas el otro.',
        'Antes de cualquier operación destructiva, copia de seguridad.'
      ] }
    ]
  },
  {
    id: 'asistente',
    tipo: 'hijo',
    zona: 'homelab',
    cinta: 'asistente',
    titulo: 'Asistente personal con IA',
    estado: { color: 'ambar', texto: 'mejorando' },
    frase: 'Un bot de Telegram que escribe y consulta mis notas.',
    claves: ['Le dicto y lo guarda organizado', 'Responde desde mis notas', 'Diseño mío, código con ayuda de IA'],
    secciones: [
      { tipo: 'texto', titulo: 'Qué hace', abierta: true, parrafos: [
        'Le escribo por Telegram «apunta que he quedado con Marta en el gimnasio» y lo guarda en la nota del día, enlazando personas y lugares. Le pregunto «¿qué hice el jueves?» o «¿cuándo vi a Marta?» y responde con lo que hay en mis notas. También crea citas y tareas en el calendario de Obsidian.'
      ] },
      { tipo: 'diagrama', titulo: 'Cómo funciona', abierta: true, nombre: 'asistente',
        pie: 'La IA decide qué hacer; el código lo ejecuta y pone los límites.' },
      { tipo: 'lista', titulo: 'Cómo está hecho', abierta: false, items: [
        'Python, sin frameworks de agentes.',
        'Un modelo de lenguaje en la nube (Groq, plan gratuito y sin retención de datos) interpreta el mensaje y elige qué herramienta usar.',
        'Búsqueda en local: un modelo de embeddings multilingüe (entiende castellano y catalán) combinado con búsqueda de texto completo en SQLite.',
        'Lo que tiene que salir siempre bien, como las fechas, lo calcula el código y no la IA.'
      ] },
      { tipo: 'lista', titulo: 'Seguridad', abierta: false, items: [
        'Solo responde a mi cuenta de Telegram y en chat privado.',
        'Lo delicado queda pendiente hasta que lo confirmo, y esa confirmación la impone el código, no el modelo.',
        'Guarda una instantánea con git antes y después de cada cambio, para poder deshacer.',
        'No puede borrar ni mover notas.'
      ] },
      { tipo: 'texto', titulo: 'Cómo lo pruebo', abierta: false, parrafos: [
        'Antes de ponerlo en marcha, cada versión pasa 23 pruebas automáticas sin IA y un banco de frases reales que se lanzan contra el modelo sobre una copia de las notas.'
      ] },
      { tipo: 'texto', titulo: 'Evaluación honesta', abierta: false, parrafos: [
        'Tras dos semanas de uso diario, lo evalué: tardaba en responder, pedía demasiadas confirmaciones y había que hablarle de una forma concreta. El plan para la siguiente versión es medir primero dónde se va el tiempo, cambiar las confirmaciones por un botón de deshacer y darle menos trabajo al modelo.'
      ] },
      { tipo: 'texto', titulo: 'Quién hizo qué', abierta: false, parrafos: [
        'La idea, el diseño, las decisiones y el despliegue son míos. El código lo escribí con ayuda de IA, y cada versión pasa por las pruebas antes de ponerse en marcha.'
      ] }
    ]
  },
  {
    id: 'alertas',
    tipo: 'hijo',
    zona: 'homelab',
    cinta: 'alertas',
    titulo: 'Bots de alertas de precios',
    frase: 'Dos bots de Telegram que vigilan anuncios de Wallapop.',
    claves: ['Docker Compose en LXC', 'Uno para cámaras Olympus mju', 'Código ajeno, despliegue mío'],
    secciones: [
      { tipo: 'texto', titulo: 'Qué es', abierta: true, parrafos: [
        'Dos bots que vigilan anuncios de Wallapop día y noche y me avisan por Telegram. Uno está dedicado a las cámaras analógicas Olympus mju; el otro, al resto de búsquedas.'
      ] },
      { tipo: 'lista', titulo: 'Cómo lo monté', abierta: false, items: [
        'Imagen Docker de un proyecto publicado en GitHub (wallbot), desplegada con Docker Compose y un volumen persistente para no perder las búsquedas.',
        'Un contenedor LXC por bot, cada uno con su propio token.',
        'El token se cambia sin que aparezca en pantalla, y antes de aplicarlo compruebo a qué bot pertenece.'
      ] },
      { tipo: 'texto', titulo: 'Lo que aprendí', abierta: false, parrafos: [
        'Clonar un contenedor copia también su IP, su token y su base de datos. Lo cuento en «Problemas resueltos».'
      ] }
    ]
  },
  {
    id: 'incidencias',
    tipo: 'hijo',
    zona: 'homelab',
    cinta: 'incidencias',
    titulo: 'Problemas resueltos',
    frase: 'Fallos reales del homelab: síntoma, causa y solución.',
    claves: ['Un bot encendido pero mudo', 'Dos bots que se pisaban', 'Sincronización que fallaba sin avisar'],
    secciones: [
      { tipo: 'incidentes', titulo: 'Cuatro casos', abierta: true, items: [
        {
          titulo: 'Tras un corte de luz, un bot dejó de responder',
          sintoma: 'El contenedor aparecía como encendido, pero el bot no contestaba.',
          causa: 'Los contenedores habían heredado el DNS de la VPN, que no estaba disponible dentro de ellos.',
          solucion: 'Asignar un DNS fijo a cada contenedor y reiniciarlo.',
          leccion: '«Encendido» no significa «funcionando». Un buen monitor tiene que hacer una petición real, no solo un ping.'
        },
        {
          titulo: 'Dos bots que se pisaban',
          sintoma: 'Después de clonar un contenedor, el bot nuevo funcionaba a medias y el original dejó de responder.',
          causa: 'Dos fallos a la vez: la IP estaba duplicada y los dos bots usaban el mismo token, algo que Telegram rechaza con un error 409 (Conflict).',
          solucion: 'IP nueva para el clon y el token correcto en cada uno, comprobado comparando una huella SHA-256 de cada token, sin mostrarlo nunca en pantalla.',
          leccion: 'Un clon lo hereda todo: IP, credenciales y datos. Hay que cambiarlo antes de arrancarlo.'
        },
        {
          titulo: 'La sincronización fallaba sin explicación',
          sintoma: 'El cliente de sincronización del servidor fallaba sin ningún mensaje útil.',
          causa: 'En modo detallado vi que la última petición era la versión de la base de datos. Leyendo el código del cliente encontré el motivo: solo aceptaba la versión 12 del formato y el servidor ya estaba en la 13.',
          solucion: 'Compilar el cliente desde la versión correcta del código fuente y volver a darlo de alta.',
          leccion: 'Una herramienta que falla «sin motivo» se diagnostica leyendo su código.'
        },
        {
          titulo: 'La IA seguía las reglas a medias',
          sintoma: 'En las pruebas con el modelo real, el asistente olvidaba proponer personas nuevas, calculaba mal «el viernes» o hacía solo la mitad de una relación.',
          causa: 'Dependía de que el modelo cumpliera instrucciones escritas en el prompt, y no siempre lo hace.',
          solucion: 'Pasar esas reglas a la estructura: campos obligatorios en las herramientas, un calendario real en el prompt y confirmaciones escritas por el código.',
          leccion: 'Lo que tiene que salir bien siempre no se le pide a la IA: lo hace el código.'
        }
      ] }
    ]
  },
  {
    id: 'habilidades',
    tipo: 'principal',
    cinta: 'habilidades',
    titulo: 'Habilidades',
    frase: 'Ordenadas por dónde las he usado, no por porcentajes.',
    claves: ['Trabajo: rack, red, SQL y Python', 'Homelab: Proxmox, Docker y Linux', 'Clase: AD, GPO, PowerShell y Cisco'],
    secciones: [
      { tipo: 'habilidades', titulo: 'Técnicas', abierta: true },
      { tipo: 'personales', titulo: 'Personales, con ejemplos', abierta: false }
    ]
  },
  {
    id: 'formacion',
    tipo: 'principal',
    cinta: 'formacion',
    titulo: 'Formación e idiomas',
    estado: { color: 'ambar', texto: 'en curso' },
    frase: '2.º de ASIX en La Salle Gràcia, hasta 2027.',
    claves: ['CFGS ASIX (2025 – 2027)', 'Inglés B2, título de 2026', 'Nativo en rumano, castellano y catalán'],
    secciones: [
      { tipo: 'formacion', titulo: 'Estudios', abierta: true },
      { tipo: 'idiomas', titulo: 'Idiomas', abierta: true }
    ]
  },
  {
    id: 'fuera',
    tipo: 'principal',
    cinta: 'fuera-de-horario',
    titulo: 'Fuera del trabajo',
    frase: 'Judo y fotografía analógica.',
    claves: ['Judo: cinturón marrón', 'Profesor de judo de 2023 a 2026', 'Fotografía en carrete'],
    secciones: [
      { tipo: 'texto', titulo: 'Judo', abierta: true, parrafos: [
        'Cinturón marrón. Además de entrenar, di clases en la Escuela Closa de 2023 a 2026, a grupos de niños y de adultos. Alumnos míos han sido campeones de Catalunya en varias ocasiones.',
        'El judo me ha dado constancia: repetir una técnica hasta que sale bien se parece mucho a perseguir un fallo hasta encontrar la causa.'
      ] },
      { tipo: 'texto', titulo: 'Fotografía analógica', abierta: true, parrafos: [
        'Fotografío en carrete. Estoy programando una web propia para mis fotos y de ahí sale la idea de este lienzo: el mosaico libre y el efecto lupa al pasar el ratón los hice primero para ella.'
      ] }
    ]
  },
  {
    id: 'contacto',
    tipo: 'principal',
    cinta: 'contacto',
    titulo: 'Contacto',
    frase: 'Escríbeme por correo o por LinkedIn.',
    claves: ['Correo electrónico', 'LinkedIn: adrian-malai', 'GitHub: madrian861'],
    secciones: [
      { tipo: 'contacto', titulo: 'Dónde encontrarme', abierta: true }
    ]
  }
];

// Recuadros discontinuos que agrupan proyectos (como zonas en un esquema de red)
const ZONAS = {
  opentech: { cinta: 'opentech', titulo: 'Trabajo' },
  homelab: { cinta: 'homelab', titulo: 'En casa' }
};
