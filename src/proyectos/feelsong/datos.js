import pieza from "./medios/pieza.webp?url";
export default {
  id: "feelsong", nombre: "Feelsong", tema: "noche",
  tipo: "La emoción de una canción, en vivo",
  papel: "Diseñé el tablero y toda la parte visual",
  resumen: "Un show que cambia de color y de forma con la emoción de la canción mientras suena.",
  en: {
    tipo: "The emotion of a song, live",
    papel: "I designed the dashboard and all the visuals",
    resumen: "A show that changes color and shape with the emotion of the song as it plays."
  },
  miniatura: pieza,
  pieza: { ancho: 660, alto: 420, lienzo: true } // lo dibuja pieza.js
};
