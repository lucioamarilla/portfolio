/* Dónde se para el personaje para usar cada objeto y hacia dónde mira.
   near: false -> solo se usa tocándolo, no aparece al pasar cerca. */

/** Dónde se para el personaje para usar cada objeto y hacia dónde mira.
    near: false -> solo se usa tocándolo, no aparece al pasar cerca. */
export const SPOTS = {
  Power_Button: { stand: [0.9, 0.68], reach: true }, PC_Case: { stand: [0.9, 0.68], reach: true, near: false },
  Chair: { stand: [-0.55, 1.13] }, Monitor_Main: { stand: [-0.55, 1.13], near: false }, Monitor_Secondary: { stand: [-0.55, 1.13], near: false },
  Headphones: { stand: [-0.96, 0.68], reach: true }, Gamepad: { stand: [-0.68, 0.68], reach: true }, Switch: { stand: [-0.42, 0.68], reach: true },
  Mug: { stand: [0.58, 0.68], reach: true }, Lamp: { stand: [-1.36, 0.3], reach: true }, Window: { stand: [-1.3, 0.95], reach: true, near: false },
  Board: { stand: [1.56, 1.2], reach: true }, Toolbox: { stand: [1.58, 1.52], reach: true }, Phone: { stand: [1.58, 0.84], reach: true },
  Tech_Shelf: { stand: [-0.22, 2.8], reach: true }, Diploma: { stand: [-1.1, 2.4], reach: true }, Floor_Fan: { stand: [1.4, 0.5], reach: true },
  Drawer_1: { stand: [0.82, 0.78], near: false }, Drawer_2: { stand: [0.82, 0.78], near: false }, Drawer_3: { stand: [0.82, 0.78], near: false }, Drawer_4: { stand: [0.82, 0.78], near: false }
};
