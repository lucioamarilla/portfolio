/* Terminal y su easter egg. */

export const terminal = {
  user: 'lucioamarilla',
  host: 'portfolio',
  welcome: 'Escribí un comando o usá los botones de abajo. Con help ves la lista.',
  // Comando que ya aparece ejecutado en el monitor al cargar la página
  startup: 'whoami',
  // Botones de acceso rápido: texto -> comando que ejecutan
  quick: { help: 'help', projects: 'projects', whoami: 'whoami', neofetch: 'neofetch', experiencia: 'cat experiencia.txt', contacto: 'cat contacto.txt' },
  // Descripciones de `help` (un comando que no figura acá funciona igual, pero queda oculto)
  help: {
    help: 'Muestra esta lista',
    whoami: 'Quién soy',
    ls: 'Lista archivos y carpetas',
    cat: 'Muestra un archivo: cat sobre_mi.txt',
    projects: 'Mis proyectos principales',
    neofetch: 'Specs de mi equipo y mi stack',
    red: 'Entra a la red de Papel Misionero en 3D',
    ping: 'Manda un ping y sigue al paquete: ping empaque',
    nmap: 'Escanea este portfolio',
    clear: 'Limpia la terminal',
    exit: 'Levantarse de la silla',
    poweroff: 'Apaga la PC'
  },
  // Texto del arranque: [estado, línea]. {CPU}, {GPU}, {RAM} y {Sistema} salen de specs.equipo
  boot: [
    ['', 'portfolio BIOS'],
    ['', 'CPU  {CPU}'],
    ['', 'GPU  {GPU}'],
    ['', 'RAM  {RAM}'],
    ['', 'Iniciando {Sistema}'],
    ['OK', 'Discos montados'],
    ['OK', 'Red conectada'],
    ['OK', 'Cortafuegos activo'],
    ['OK', 'Proyectos cargados'],
    ['OK', 'Sesión de {user}']
  ]
};

// Easter egg: `nmap` / `scan`
export const scan = {
  target: 'portfolio.local (127.0.0.1)',
  ports: [
    { port: '22/tcp',   state: 'open',     service: 'ssh',      info: 'probá: whoami' },
    { port: '80/tcp',   state: 'open',     service: 'http',     info: 'probá: projects' },
    { port: '443/tcp',  state: 'open',     service: 'https',    info: 'probá: cat contacto.txt' }
  ],
  result: '3 puertos abiertos.',
  disclaimer: 'Simulación: no se escaneó ninguna red real.'
};
