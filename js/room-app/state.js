/* El estado que comparten los módulos del cuarto. Todo lo demás es de un solo módulo. */

export function createState() {
  return {
    mode: 'loading', // loading | start | moving | room | sitting | seated | network
    place: 'room', // 'room' | 'site'
    night: 0, nightGoal: 0, // cuánto es de noche, y hacia dónde va
    hallLight: 1, hallGoal: 1, // lo mismo con la luz del pasillo
    time: 0, // segundos dibujados
    seated: 0, // 0 parado, 1 sentado
    typing: 0, hand: 0, // tecleo: cuánto queda y qué mano baja
    chasing: false, chaseAllowed: false, // cámara detrás del paquete
    hovered: null, near: null, // lo señalado y lo que está al alcance
    pending: null, // comando que espera a que prenda la PC
    view: null, // encuadre sentado frente a los monitores
    tracking: null, // ajuste de cámara mientras el personaje cruza la puerta
    drawers: {} // cajones abiertos
  };
}
