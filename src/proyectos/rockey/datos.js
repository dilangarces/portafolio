import pieza from "./medios/pieza.webp?url";
import discos from "./medios/discos.mp4?url";
export default {
  id: "rockey", nombre: "Rockey", tema: "hielo",
  tipo: "Un juego 3D que se controla con la voz",
  papel: "Dirigí el equipo e hice la voz y la física",
  resumen: "Un juego 3D en el navegador que se controla solo con la voz: dices un color y la plataforma se inclina.",
  miniatura: pieza,
  pieza: { ancho: 660, alto: 420, video: discos, imagen: pieza }
};
