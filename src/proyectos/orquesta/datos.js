import completa from "./medios/banda-completa.webp?url";
import poster from "./medios/poster.webp?url";
import banda from "./medios/banda.mp4?url";
export default {
  id: "orquesta", nombre: "Orquesta", tema: "teatro",
  tipo: "Un juego donde diriges la banda",
  papel: "Coordiné el trabajo, el escenario y las interacciones",
  resumen: "Un juego donde diriges una banda y decides qué instrumentos suenan mientras avanza la canción.",
  en: {
    tipo: "A game where you conduct the band",
    papel: "I coordinated the work, the stage and the interactions",
    resumen: "A game where you conduct a band and decide which instruments play as the song moves along."
  },
  miniatura: completa,
  pieza: { ancho: 660, alto: 420, video: banda, imagen: poster }
};
