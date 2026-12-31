// archivo, instrumento, pista de sonido, punto de la imagen que no se recorta y momento en que entra
export const MUS = [
  { id: "baterista", nombre: "Batería", en: "Drums", pista: "Bateria", px: 38, entra: .12 },
  { id: "bajista", nombre: "Bajo", en: "Bass", pista: "Bajo", px: 50, entra: .24 },
  { id: "pianista", nombre: "Piano", en: "Piano", pista: "Piano", px: 46, entra: .36 },
  { id: "cantante", nombre: "Voz", en: "Vocals", pista: "Voz", px: 48, entra: .48 },
  { id: "saxofones", nombre: "Saxofón", en: "Saxophone", pista: "Saxofon", px: 54, entra: .6 }
];
// Ocho compases de «Pueblo Feliz», una pista por instrumento.
const v = import.meta.glob("./sonido/*.m4a", { eager: true, query: "?url", import: "default" });
export const PISTAS = Object.fromEntries(Object.entries(v).map(([k, u]) => [k.slice(9, -4), u]));
