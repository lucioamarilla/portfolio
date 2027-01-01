/* Textos de la interfaz. */

export const ui = {
  pageTitle: 'Lucio Amarilla | Portfolio',
  start: {
    tagline: 'redes, linux y seguridad informática',
    loading: 'Cargando',
    enter: 'Entrar',
    failed: 'Este navegador no pudo abrir la versión 3D.'
  },
  page: 'Ver como página',
  enterRoom: 'Entrar al cuarto',
  // Controles: [tecla, qué hace]
  hint: [['WASD', 'caminar'], ['Mouse', 'mirar'], ['E', 'usar'], ['V', 'cambiar de vista']],
  hintTouch: [['Palanca', 'caminar'], ['Arrastrar', 'mirar'], ['Tocar', 'usar']],
  stand: 'Levantarse',
  close: 'Cerrar',
  powerOn: 'Prender la PC',
  skip: 'Clic o cualquier tecla para saltar',
  projects: 'Proyectos',
  contact: 'Contacto',
  view: ['Tercera persona', 'Primera persona'],
  sound: ['Con sonido', 'Sin sonido'],
  night: ['De noche', 'De día'],
  // Cartel de cada objeto. Con dos textos: [con la PC apagada, con la PC prendida]
  labels: {
    Power_Button: ['Prender la PC', 'Apagar la PC'],
    PC_Case: ['Prender la PC', 'Ver los componentes'],
    Chair: 'Sentarse a la PC',
    Monitor_Main: ['Sentarse a la PC', 'Abrir la terminal'],
    Monitor_Secondary: ['Sentarse a la PC', 'Ver los proyectos'],
    Headphones: 'Escuchar música',
    Gamepad: 'Ver videojuegos',
    Switch: 'Entrar a la red',
    Lamp: ['Hacer de noche', 'Hacer de día'], // acá el orden es [de día, de noche]
    Window: ['Hacer de noche', 'Hacer de día'],
    Board: 'Ver los proyectos',
    Tech_Shelf: 'Ver con qué trabajo',
    Diploma: 'Ver qué estudio',
    Toolbox: 'Ver dónde trabajé',
    Phone: 'Contacto',
    Mug: 'Tomar café',
    Drawer: ['Abrir el cajón', 'Cerrar el cajón'], // [cerrado, abierto]
    Floor_Fan: ['Prender el ventilador', 'Apagar el ventilador'] // [apagado, prendido]
  },
  toolbox: 'Experiencia',
  diploma: 'Estudios',
  courses: 'Cursos',
  languages: 'Idiomas',
  allTech: 'Todas las tecnologías',
  allProjects: 'Todos los proyectos',
  inPC: 'Caminar por la red',
  network: {
    panel: 'Planilla',
    back: 'Volver al cuarto', from: 'Desde', to: 'Hacia', send: 'Mandar ping', internet: 'Internet',
    cut: 'Cortar el enlace', repair: 'Reparar el enlace', repo: 'Ver el proyecto en GitHub',
    all: 'Toda la red', cutIsp: 'Cortar', repairIsp: 'Reparar'
  },
  landing: {
    seeProjects: 'Ver proyectos',
    write: 'Escribirme',
    nav: [['proyectos', 'Proyectos'], ['tecnologias', 'Tecnologías'], ['experiencia', 'Experiencia'], ['contacto', 'Contacto']],
    portrait: 'Retrato de Lucio hecho con puntos de color',
    projects: 'Proyectos',
    details: 'Qué hice',
    code: 'Código en GitHub',
    tech: 'Con qué trabajo',
    usedIn: 'Lo usé en',
    turn: 'Arrastrá para girarlo',
    experience: 'Experiencia',
    studies: 'Estudios',
    about: 'Sobre mí',
    contact: 'Contacto',
    fields: { lookingFor: 'Busco', availability: 'Disponibilidad', location: 'Vivo en' },
    doorText: 'Detrás de esta puerta está mi cuarto, en 3D. Se recorre caminando, y la PC anda.'
  }
};
