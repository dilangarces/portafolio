// Una web publicada: no tiene página propia, la pieza abre el sitio real (url).
// «larga» es la captura de toda la página, que se recorre al pasar el cursor.
import inicio from "./medios/inicio-es.webp?url";
import pagina from "./medios/pagina-es.webp?url";
import inicioEn from "./medios/inicio-en.webp?url";
import paginaEn from "./medios/pagina-en.webp?url";
export default {
  id: "catering-pro", nombre: "Catering Pro", url: "https://cateringpro.co/",
  tipo: "Web para una empresa de catering en Bogotá",
  papel: "Hice el diseño, la estructura y la programación",
  en: {
    tipo: "Website for a catering company in Bogotá",
    papel: "I did the design, structure and programming",
    miniatura: inicioEn,
    pieza: { ancho: 660, alto: 420, imagen: inicioEn, larga: paginaEn }
  },
  miniatura: inicio,
  pieza: { ancho: 660, alto: 420, imagen: inicio, larga: pagina }
};
