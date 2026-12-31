import pieza from "./medios/pieza.webp?url";
import discos from "./medios/discos.mp4?url";
export default {
  id: "rockey", nombre: "Rockey", tema: "hielo",
  tipo: "Un juego 3D que se controla con la voz",
  papel: "Dirigí el equipo e hice la voz y la física",
  resumen: "Un juego 3D en el navegador que se controla solo con la voz: dices un color y la plataforma se inclina.",
  en: {
    tipo: "A 3D game you control with your voice",
    papel: "I led the team and built the voice and physics",
    resumen: "A 3D browser game controlled only by voice: say a color and the platform tilts."
  },
  miniatura: pieza,
  pieza: { ancho: 660, alto: 420, video: discos, imagen: pieza }
};
