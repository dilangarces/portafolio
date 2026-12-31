import pieza from "./medios/pieza.webp?url";
export default {
  id: "feelsong", nombre: "Feelsong", tema: "noche",
  tipo: "La emoción de una canción, en vivo",
  papel: "Diseñé el tablero y toda la parte visual",
  resumen: "Un show que cambia de color y de forma con la emoción de la canción mientras suena.",
  miniatura: pieza,
  pieza: { ancho: 660, alto: 420, lienzo: true } // lo dibuja pieza.js
};
