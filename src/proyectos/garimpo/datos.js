import pieza from "./medios/pieza.webp?url";
export default {
  id: "garimpo", nombre: "Garimpo", tema: "selva",
  tipo: "Minería ilegal en fotos aéreas de la Amazonía",
  papel: "Lideré la segmentación y la clasificación",
  resumen: "Una red neuronal que encuentra minas ilegales de oro en fotos aéreas de la Amazonía y mide cuánta selva ocupan.",
  en: {
    tipo: "Illegal mining in aerial photos of the Amazon",
    papel: "I led segmentation and classification",
    resumen: "A neural network that finds illegal gold mines in aerial photos of the Amazon and measures how much forest they take up."
  },
  miniatura: pieza,
  pieza: { ancho: 660, alto: 420, imagen: pieza }
};
