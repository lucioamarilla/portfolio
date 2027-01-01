/* Música y juegos. */

// Auriculares: openings de Black Clover en versión completa, siempre desde el principio.
// Cada tema puede tener varios enlaces: si el primero no anda, prueba con el siguiente.
export const music = {
  shuffle: false, // true: elige el opening al azar
  tracks: [
    { name: 'OP 1: Haruka Mirai',       links: ['https://youtu.be/tf61cA6a-N0', 'https://youtu.be/uWPbjtsQjGc'] },
    { name: 'OP 2: PAiNT it BLACK',     links: ['https://youtu.be/OaXiTwgkDAw'] },
    { name: 'OP 3: Black Rover',        links: ['https://youtu.be/VSucxMB_Z6k'] },
    { name: 'OP 4: Guess Who Is Back',  links: ['https://youtu.be/M-ROgEvfkqE'] },
    { name: 'OP 5: Gamushara',          links: ['https://youtu.be/TciQvQFTzHo'] },
    { name: 'OP 6: Rakugaki Page',      links: ['https://youtu.be/KGZHMLtcQ1U', 'https://youtu.be/hMKJI3cgyls'] },
    { name: 'OP 7: JUSTadICE',          links: ['https://youtu.be/Wn-uiYZK3WI'] },
    { name: 'OP 8: sky & blue',         links: ['https://youtu.be/RYJ4VE1uRx4'] },
    { name: 'OP 9: RiGHT NOW',          links: ['https://youtu.be/SD0LHSjpBNQ'] },
    { name: 'OP 10: Black Catcher',     links: ['https://youtu.be/hP6VM6YAMIE'] },
    { name: 'OP 11: Stories',           links: ['https://youtu.be/z7W-ELM10z4'] },
    { name: 'OP 12: Everlasting Shine', links: ['https://youtu.be/EE63e2RJlpc', 'https://youtu.be/R6FKujT2Ouk'] },
    { name: 'OP 13: Grandeur',          links: ['https://youtu.be/7RyewjSWnFo'] },
    { name: 'OP 14: Kienai Riyuu',      links: ['https://youtu.be/yBgpZvOvccM'] }
  ],
  next: 'Siguiente',
  loading: 'Cargando...',
  error: 'No se pudo reproducir acá.',
  onlyOnline: 'La música funciona cuando la página está publicada.',
  openLink: 'Abrir en YouTube'
};

export const gamepad = {
  title: 'Juego a',
  list: ['League of Legends', 'Overwatch', 'Deadlock']
};
