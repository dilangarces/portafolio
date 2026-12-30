// archivo, instrumento, pista de sonido, punto de la imagen que no se recorta y momento en que entra
export const MUS = [
  { id: "baterista", nombre: "Batería", pista: "Bateria", px: 36, entra: .15 },
  { id: "pianista", nombre: "Piano", pista: "Piano", px: 42, entra: .3 },
  { id: "cantante", nombre: "Voz", pista: "Voz", px: 50, entra: .45 },
  { id: "saxofones", nombre: "Saxofón", pista: "Saxofon", px: 46, entra: .6 }
];
// El sonido aparece solo si las cuatro pistas están en la carpeta "sonido".
// Hoy esperan en "sonido-pendiente" hasta confirmar el permiso de la canción.
const v = import.meta.glob("./sonido/*.m4a", { eager: true, query: "?url", import: "default" });
export const PISTAS = Object.fromEntries(Object.entries(v).map(([k, u]) => [k.slice(9, -4), u]));
export const conSonido = MUS.every(m => PISTAS[m.pista]);
