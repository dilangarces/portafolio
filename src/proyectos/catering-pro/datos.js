// «larga» es la captura de toda la página, que se recorre al pasar el cursor.
import inicio from "./medios/inicio-es.webp?url";
import pagina from "./medios/pagina-es.webp?url";
import inicioEn from "./medios/inicio-en.webp?url";
import paginaEn from "./medios/pagina-en.webp?url";
export default {
  id: "catering-pro", nombre: "Catering Pro", tema: "carta",
  tipo: "Web para una empresa de catering en Bogotá",
  papel: "Hice el diseño, la estructura y la programación",
  resumen: "La web de una empresa de catering en Bogotá, en español e inglés: diseño, estructura y programación.",
  en: {
    tipo: "Website for a catering company in Bogotá",
    papel: "I did the design, structure and programming",
    resumen: "The website of a catering company in Bogotá, in Spanish and English: design, structure and programming.",
    miniatura: inicioEn,
    pieza: { ancho: 660, alto: 420, imagen: inicioEn, larga: paginaEn }
  },
  miniatura: inicio,
  pieza: { ancho: 660, alto: 420, imagen: inicio, larga: pagina }
};
