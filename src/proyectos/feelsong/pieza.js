// La pieza que cuelga en la portada: el show en miniatura
import { $, quieto } from "../../lib/util.js";
import { Cancion, pintaShow } from "./cancion.js";
export default el => {
  const c = $("canvas", el), x = c.getContext("2d"), n = new Float32Array(32);
  const pinta = () => { const t = quieto ? 26 : Cancion.pos(); pintaShow(x, c.width, c.height, t, Cancion.niveles(t, n)); };
  pinta(); return quieto ? null : pinta;
};
