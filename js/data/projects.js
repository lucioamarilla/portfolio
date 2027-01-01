/* Proyectos. `id` es el nombre del archivo en la terminal: proyectos/<id>.md */

// `id` es el nombre del archivo: proyectos/<id>.md
export const projects = [
  {
    id: 'papel-misionero',
    name: 'Red para Papel Misionero',
    area: 'Redes',
    summary: 'Red de datos para una planta industrial de 20 hectáreas y 8 edificios, diseñada y configurada en Cisco Packet Tracer. Trabajo académico.',
    details: [
      '19 equipos de red, 135 puestos y 7 VLAN, con ruteo por subinterfaces 802.1Q y DHCP.',
      '4 enlaces redundantes con Rapid-PVST, y BPDU Guard en los puertos de acceso.',
      'Firewall con ACL, NAT y dos salidas a Internet.',
      'Backbone de fibra monomodo y cableado estructurado según TIA-568.',
      'Planos, materiales, etiquetado, plan de pruebas y manual de operación.',
      'La primera etapa, de diseño, fue en equipo de tres personas.'
    ],
    stack: ['Cisco IOS', 'VLAN', 'Rapid-PVST', 'NAT', 'ACL', 'DHCP', 'Packet Tracer'],
    status: 'Entregado en octubre de 2026',
    url: 'https://github.com/lucioamarilla/red-papel-misionero',
    model: 'red' // comando que abre su recorrido 3D
  },
  {
    id: 'argos',
    name: 'Argos',
    area: 'Seguridad',
    summary: 'Dice qué fallas de seguridad conocidas afectan a las PC de una empresa y qué conviene actualizar primero. Si no puede saberlo, responde «no lo sé».',
    details: [
      'Cruza el inventario de cada PC con fuentes oficiales: CISA KEV, NVD, EPSS, MSRC, Debian, Ubuntu y Red Hat, entre otras.',
      'Evalúa 19 programas y los parches de Windows, Ubuntu, Debian y Red Hat.',
      'Cada empresa ve solo sus datos, con seguridad por filas en PostgreSQL y roles de administrador y de solo lectura.',
      'Más de 500 pruebas automáticas. En 129 casos conocidos no dio falsos negativos ni falsos positivos.',
      'Scripts de inventario para Linux y Windows, reportes en PDF e interfaz en español, inglés y portugués.',
      'Por ahora corre en una sola máquina: falta prepararlo para datos reales y probar el script en un Windows real.'
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Docker', 'Claude Code'],
    status: 'En curso, desde diciembre de 2026',
    url: 'https://github.com/lucioamarilla/argos'
  },
  {
    id: 'laboratorio-redes',
    name: 'Laboratorio de redes',
    area: 'Redes',
    summary: 'Ocho topologías LAN diseñadas y validadas en Cisco Packet Tracer durante las prácticas en la UCP.',
    details: [
      'Subnetting IPv4, DHCP, NAT y VLAN.',
      'Conectividad completa entre todos los segmentos en las evaluaciones.',
      'Diagnóstico con ping, ipconfig, tracert y Wireshark.'
    ],
    stack: ['Cisco Packet Tracer', 'Wireshark'],
    status: 'En curso, desde 2026',
    url: ''
  },
  {
    id: 'dotfiles',
    name: 'Dotfiles de Linux',
    area: 'Linux',
    summary: 'Mis entornos de escritorio para EndeavourOS (i3) y Debian (bspwm), con instaladores en Bash.',
    details: [
      'Adapté a Debian el entorno de gh0stzk, hecho para Arch.',
      'Porté a X11 los atajos de teclado de JaKooLit para Hyprland.'
    ],
    stack: ['Bash', 'i3', 'bspwm', 'kitty', 'rofi', 'picom'],
    status: 'Publicado en octubre de 2026',
    url: 'https://github.com/lucioamarilla/dotfiles_endeavouros'
  },
  {
    id: 'tfinder',
    name: 'TFinder',
    area: 'Backend',
    summary: 'Plataforma para mesas de rol: campañas, wiki, calendario con votación, búsqueda de jugadores, feed social y personajes de Pathfinder 1e.',
    details: [
      'Cuatro microservicios con FastAPI, cada uno con su base PostgreSQL.',
      'Eventos asíncronos con RabbitMQ, caché y sesiones JWT con Redis.',
      'Pruebas automáticas de backend y frontend, y despliegue con Docker Compose.',
      'Proyecto en equipo de dos personas.'
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'RabbitMQ', 'Vue 3', 'Docker'],
    status: 'En curso, desde 2026',
    url: 'https://github.com/lucioamarilla/TFinder/tree/entrega/proyecto-final'
  },
  {
    id: 'sgiu',
    name: 'SGIU',
    area: 'Backend',
    summary: 'Sistema de Gestión Inteligente Unificado para emprendedores: ventas, productos, stock y movimientos financieros.',
    details: [
      'Desarrollé el backend: ventas, stock, movimientos, balance y panel de indicadores.',
      'La venta, el movimiento de dinero y el descuento de stock se registran en una sola transacción.',
      'Implementé autenticación JWT y control de acceso por roles.',
      'Escribí pruebas unitarias y de integración, y validé la API con Insomnia.',
      'Proyecto en equipo.'
    ],
    stack: ['Java', 'Spring Boot', 'MariaDB', 'JWT', 'Docker'],
    status: 'En curso, desde 2026',
    url: 'https://github.com/lucresistemas-byte/SGI-U'
  },
  {
    id: 're-cicla2',
    name: 'Re-cicla2',
    area: 'IA',
    summary: 'Prototipo que reconoce residuos con una cámara e IA y suma puntos canjeables en una app Android.',
    details: [
      'Lideré el equipo: dividí el proyecto en 19 tareas y coordiné el trabajo en GitHub.',
      'Reconocimiento de plástico, cartón y rechazo con visión por computadora.',
      'Saldo e historial del usuario en la app.'
    ],
    stack: ['Python', 'Flask', 'OpenCV', 'Roboflow', 'Firebase', 'Kotlin'],
    status: 'Junio de 2026',
    url: ''
  },
  {
    id: 'javier',
    name: 'J.A.V.I.E.R.',
    area: 'IA',
    summary: 'Asistente de voz que funciona sin internet: escucha, transcribe, responde con un modelo de lenguaje local y habla.',
    details: [
      'Graba solo cuando detecta voz y transcribe en español con Whisper.',
      'Genera la respuesta con un modelo local en Ollama y la lee en voz alta con Piper.',
      'Arquitectura modular con inyección de dependencias.'
    ],
    stack: ['Python', 'faster-whisper', 'LangChain', 'Ollama', 'Piper'],
    status: 'Publicado en 2026',
    url: 'https://github.com/lucioamarilla/J.A.V.I.E.R.'
  },
  {
    id: 'agro-chat',
    name: 'Agro Chat',
    area: 'IA',
    summary: 'Asistente conversacional para cultivos hidropónicos que combina bibliografía, sensores y clima.',
    details: [
      'Responde consultas teóricas con RAG sobre una base vectorial FAISS.',
      'Genera informes con datos de sensores (ThingSpeak) y del clima (OpenWeatherMap).',
      'Clasifica cada pregunta para decidir cómo responderla, con LangGraph.'
    ],
    stack: ['Python', 'FastAPI', 'LangChain', 'LangGraph', 'FAISS', 'Streamlit'],
    status: 'Noviembre 2024',
    url: 'https://github.com/lucioamarilla/agro_chat'
  }
];
