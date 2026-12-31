// Feelsong: del silencio al show
import { $, $$, quieto, entre, suave, recorrido, ritmo, bucle, di } from "../../lib/util.js";
import { Cancion, EMOCIONES, coloresEn, pintaShow } from "./cancion.js";

const sec = $(".viaje"), h1 = $("h1", sec), c = $(".mundo3d", sec), show = $(".show", sec), puerta = $(".puerta", sec), pasos = $$(".paso", sec), son = $(".sonido", sec);
const sx = show.getContext("2d");
const n = new Float32Array(32), mirada = { x: 0, y: 0 };
let mundo = null, mx = 0, my = 0, pidio = false, abierto = 0;
const mover = e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }; addEventListener("pointermove", mover);
// el 3D se baja aparte, para que el título aparezca de inmediato
const medir = ritmo(k => mundo?.escala(k));
import("./mundo.js").then(async m => { const w = m.creaMundo(c); await w?.lista; mundo = w; requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add("listo"))); });
const rotula = () => { son.setAttribute("aria-pressed", Cancion.suena); $("span", son).textContent = Cancion.suena ? di("Quitar sonido", "Turn sound off") : di("Activar sonido", "Turn sound on"); };
// el show se abre cuando la persona lo pide; si sigue bajando, se abre igual, en silencio
$(".abre", puerta).onclick = async () => { pidio = true; await Cancion.activa(); rotula(); };
$(".mudo", puerta).onclick = () => { pidio = true; };
son.onclick = async () => { Cancion.suena ? Cancion.calla() : await Cancion.activa(); pidio = true; rotula(); };
bucle(sec, t => {
  const P = recorrido(sec), s = Cancion.pos();
  document.body.classList.toggle("en-escena", scrollY < sec.offsetHeight - 80);
  Cancion.niveles(s, n); const col = coloresEn(s), llega = P > .6;
  if (P < .5) pidio = Cancion.suena;
  const meta = llega && (pidio || P > .86) ? 1 : 0; abierto += (meta - abierto) * (quieto ? 1 : .045); if (Math.abs(meta - abierto) < .002) abierto = meta;
  if (abierto) { const e = Math.min(devicePixelRatio || 1, 1920 / innerWidth), w = innerWidth * e | 0, h = innerHeight * e | 0; if (show.width != w || show.height != h) { show.width = w; show.height = h; } pintaShow(sx, w, h, s, n); }
  show.style.clipPath = `circle(${abierto * 75}% at 50% 50%)`; show.style.visibility = abierto ? "visible" : "hidden";
  mirada.x += ((quieto ? 0 : mx) - mirada.x) * .05; mirada.y += ((quieto ? 0 : my) - mirada.y) * .05;
  if (mundo) { medir(t); mundo.pinta(t, suave(0, 1, P / .66) * .35 + entre(P / .66) * .65, n, col, 1 - abierto * .62, mirada); }
  h1.style.opacity = 1 - suave(.1, .26, P); h1.style.scale = 1 + P * 1.3;
  pasos[0].style.opacity = suave(.17, .23, P) * (1 - suave(.32, .38, P)); pasos[1].style.opacity = suave(.4, .46, P) * (1 - suave(.54, .59, P));
  const pide = suave(.61, .67, P) * (1 - Math.min(1, abierto * 3)); puerta.style.opacity = pide; puerta.inert = pide < .5; son.classList.toggle("no", pide > .2);
  $$("i b", son).forEach((b, i) => b.style.scale = `1 ${Cancion.suena ? entre(.15 + n[4 + i * 6] * 1.6, .15, 1) : .15}`);
});
/* Tablero */
const tab = $(".tablero"), ci = $(".cinta"), x = ci.getContext("2d"), pal = $(".ahora strong"); let antes = "";
const env = Array.from({ length: 240 }, (_, i) => Cancion.niveles(i / 240 * Cancion.LARGO + .05).reduce((a, b) => a + b, 0) / 32);
const tope = Math.max(...env);
let lento = 0;
bucle(tab, t => {
  const s = Cancion.pos(), e = Cancion.emocionEn(s), d = Math.min(devicePixelRatio, 2), w = ci.clientWidth, h = ci.clientHeight;
  if (ci.width != w * d) { ci.width = w * d; ci.height = h * d; } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  const N = w < 600 ? 80 : 240, sal = 240 / N;
  for (let i = 0; i < N; i++) { const q = i / N * Cancion.LARGO, a = h * (.06 + .9 * env[i * sal] / tope), cc = { triste: "#4d86d6", neutral: "#92A6C4", alegre: "#FF9500" }[Cancion.emocionEn(q)]; x.globalAlpha = q <= s ? 1 : .3; x.fillStyle = cc; x.fillRect(i / N * w, (h - a) / 2, w / N * .62, a); }
  x.globalAlpha = 1; x.fillStyle = "#fff"; x.fillRect(s / Cancion.LARGO * w, 0, 2, h);
  if (e != antes) { antes = e; pal.textContent = EMOCIONES[e].nombre; pal.style.color = { triste: "#5f97e4", neutral: "#a9bad3", alegre: "#FF9500" }[e]; $(".m-tempo").textContent = EMOCIONES[e].tempo; }
  if (t - lento > .3) { lento = t; Cancion.niveles(s, n); let a = 0, b = 0, z = 0; n.forEach((v, i) => { a += v * 440 * 2 ** ((28 + i / 31 * 72 - 69) / 12); b += v; if (i > 25) z += v; });
    $(".m-brillo").textContent = Math.round(a / b / 10) * 10; $(".m-textura").textContent = (z / b).toFixed(2).replace(".", di(",", ".")); }
});
addEventListener("pagehide", () => { Cancion.calla(); rotula(); });
