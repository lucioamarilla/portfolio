/* Equipo y tecnologías. */

// `neofetch` y `cat specs.txt`
export const specs = {
  equipo: {
    Sistema: 'Ubuntu 24.04 LTS',
    Escritorio: 'Hyprland + kitty + zsh',
    CPU: 'AMD Ryzen 7 8700F',
    GPU: 'GeForce RTX 5060',
    RAM: '46,7 GiB'
  },
  stack: {
    Redes: 'Cisco IOS, MikroTik, VLAN, NAT, ACL',
    Sistemas: 'Linux, Windows 10/11, Docker, Bash',
    Seguridad: 'Nmap, Wireshark, Kali (en formación)',
    Backend: 'Java, Spring Boot, Python, FastAPI, SQL',
    IA: 'LangChain, LangGraph, Ollama, Claude Code, OpenCode'
  },
  banner: 'LA' // letras que se dibujan con caracteres en `neofetch`
};

/** Inventario de tecnologías. `id`: figura 3D (js/figures). `stack`: cómo figura en los proyectos;
    de ahí sale la lista de dónde la usé. */
export const tech = [
  { id: 'cisco', name: 'Cisco IOS', group: 'Redes', stack: ['Cisco IOS', 'Packet Tracer', 'Cisco Packet Tracer'], note: 'Administré switches Cisco en el laboratorio de la facultad. Configuro VLAN, NAT, ACL, DHCP y Rapid-PVST.' },
  { id: 'mikrotik', name: 'MikroTik', group: 'Redes', stack: [], note: 'Administré un router MikroTik en mi casa.' },
  { id: 'linux', name: 'Linux', group: 'Sistemas', stack: ['i3', 'bspwm'], note: 'Lo uso desde julio de 2025. Pasé por Debian, Ubuntu, Pop!_OS y EndeavourOS, y el próximo es CachyOS.' },
  { id: 'windows', name: 'Windows 10/11', group: 'Sistemas', stack: [], note: 'Instalo y configuro equipos para usuarios finales, y dejo los procedimientos por escrito.' },
  { id: 'docker', name: 'Docker', group: 'Sistemas', stack: ['Docker'], note: 'Despliego con Docker Compose.' },
  { id: 'bash', name: 'Bash', group: 'Sistemas', stack: ['Bash'], note: 'Escribí los instaladores de mis entornos de escritorio.' },
  { id: 'nmap', name: 'Nmap', group: 'Seguridad', stack: [], note: 'En formación. Lo uso para diagnosticar redes.' },
  { id: 'wireshark', name: 'Wireshark', group: 'Seguridad', stack: ['Wireshark'], note: 'Para encontrar fallas de conectividad mirando el tráfico.' },
  { id: 'kali', name: 'Kali', group: 'Seguridad', stack: [], note: 'En formación. Recién empiezo en seguridad, por el lado de las redes.' },
  { id: 'java', name: 'Java', group: 'Backend', stack: ['Java'], note: 'Ventas, stock, movimientos y balance de un sistema de gestión.' },
  { id: 'spring', name: 'Spring Boot', group: 'Backend', stack: ['Spring Boot'], note: 'Autenticación JWT, control de acceso por roles y pruebas de integración.' },
  { id: 'python', name: 'Python', group: 'Backend', stack: ['Python'], note: 'El lenguaje que más aparece en mis proyectos: backend, visión por computadora e IA.' },
  { id: 'fastapi', name: 'FastAPI', group: 'Backend', stack: ['FastAPI'], note: 'Microservicios y APIs para asistentes.' },
  { id: 'postgresql', name: 'PostgreSQL', group: 'Backend', stack: ['PostgreSQL'], note: 'Una base para cada microservicio.' },
  { id: 'redis', name: 'Redis', group: 'Backend', stack: ['Redis'], note: 'Caché y sesiones JWT.' },
  { id: 'rabbitmq', name: 'RabbitMQ', group: 'Backend', stack: ['RabbitMQ'], note: 'Eventos asíncronos entre servicios.' },
  { id: 'mariadb', name: 'MariaDB', group: 'Backend', stack: ['MariaDB'], note: 'Ventas, productos y stock de un sistema de gestión.' },
  { id: 'langchain', name: 'LangChain', group: 'IA', stack: ['LangChain'], note: 'Asistentes que consultan bibliografía y modelos locales.' },
  { id: 'langgraph', name: 'LangGraph', group: 'IA', stack: ['LangGraph'], note: 'Clasifica cada pregunta para decidir cómo responderla.' },
  { id: 'ollama', name: 'Ollama', group: 'IA', stack: ['Ollama'], note: 'Modelos de lenguaje en mi propia máquina, sin internet.' },
  { id: 'claude-code', name: 'Claude Code', group: 'IA', stack: ['Claude Code'], note: 'Agente de IA que trabaja sobre el código desde la terminal.' },
  { id: 'opencode', name: 'OpenCode', group: 'IA', stack: [], note: 'Agente de IA de código abierto, también en la terminal.' },
  { id: 'git', name: 'Git', group: 'Herramientas', stack: [], note: 'Para versionar mis proyectos.' },
  { id: 'github', name: 'GitHub', group: 'Herramientas', stack: [], note: 'En Re-cicla2 coordiné ahí el trabajo del equipo, dividido en 19 tareas.' },
  { id: 'neovim', name: 'Neovim', group: 'Herramientas', stack: [], note: 'Editor de texto en la terminal.' },
  { id: 'insomnia', name: 'Insomnia', group: 'Herramientas', stack: [], note: 'Para probar APIs. Con ella validé la de SGIU.' }
];
