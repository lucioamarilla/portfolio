/* Quién soy. Con `url: ''` el texto se muestra sin enlace. */

export const profile = {
  name: 'Lucio Amarilla',
  role: 'Estudiante avanzado de Ingeniería en Sistemas de Información (UCP)',
  location: 'Posadas, Misiones, Argentina',
  availability: 'Full-time',
  lookingFor: 'Soporte IT, infraestructura, redes, sysadmin',
  focus: ['Redes', 'Linux', 'Seguridad informática'],
  // Presentación corta: comando `whoami`
  summary: 'Estudio sistemas y me enfoco en redes y Linux. En seguridad informática recién empiezo.',
  // Versión larga: `cat sobre_mi.txt` (un string por párrafo)
  about: [
    'Empecé con un curso de introducción a la programación, me gustó y por eso me anoté en Ingeniería en Sistemas de Información en la UCP. Después cursé Comunicaciones, me gustó mucho y quise profundizar en redes.',
    'Administré un router MikroTik en mi casa y switches Cisco en la facultad, y uso Linux desde julio de 2025. Pasé por Debian, Ubuntu, Pop!_OS y EndeavourOS, y el próximo es CachyOS.',
    'En seguridad informática recién empiezo, por el lado de las redes. Sé usar Nmap, Wireshark y Kali.',
    'También hago soporte técnico para usuarios finales y desarrollo backend.'
  ]
};

export const contact = [
  { label: 'Email',    text: 'lucioamarilla37@gmail.com',                url: 'mailto:lucioamarilla37@gmail.com' },
  { label: 'GitHub',   text: 'github.com/lucioamarilla',                 url: 'https://github.com/lucioamarilla' },
  { label: 'LinkedIn', text: 'linkedin.com/in/lucio-amarilla-555846392', url: 'https://linkedin.com/in/lucio-amarilla-555846392' }
];

// `cat experiencia.txt`
export const experience = [
  {
    title: 'Soporte técnico independiente',
    place: 'Posadas, Misiones',
    period: 'Octubre 2026 - actualidad',
    details: [
      'Resuelvo incidencias de hardware, software y conectividad con diagnóstico por capas: hardware, sistema operativo, red y aplicación.',
      'Instalo y configuro equipos con Windows 10/11 y Ubuntu, y dejo los procedimientos por escrito.',
      'Restablezco la conectividad (IP, DHCP, DNS, Wi-Fi) guiando al usuario por teléfono o de forma remota.'
    ]
  },
  {
    title: 'Soporte IT y redes, laboratorio universitario',
    place: 'UCP',
    period: '2026 - actualidad',
    details: [
      'Administré switches Cisco.',
      'Diseñé y validé 8 topologías LAN en Cisco Packet Tracer.',
      'Diagnostiqué fallas de conectividad con ping, ipconfig, tracert y Wireshark.',
      'Instalé sistemas operativos, software y componentes de hardware, y documenté configuraciones y soluciones.'
    ]
  }
];

// `cat educacion.txt`
export const education = {
  studies: [
    { title: 'Ingeniería en Sistemas de Información', place: 'Universidad de la Cuenca del Plata', period: '2024 - en curso', note: '28 materias aprobadas, promedio 8,82' },
    { title: 'Analista en Sistemas de Información', place: 'Universidad de la Cuenca del Plata', period: '2024 - 2026', note: '' }
  ],
  courses: [
    'Bootcamp 2026: IA Generativa, LLM Apps, Agentes IA y Cursor AI (Udemy)',
    'Base de Datos desde Cero (Silicon Misiones)',
    'Python para Ciencia de Datos e IA (Silicon Misiones)',
    'Desarrollo de Asistentes Conversacionales (Silicon Misiones)'
  ],
  languages: 'Español nativo, inglés A1 (en progreso hacia B1)'
};
