// Catering Pro: la mesa llena la pantalla, se acomoda en la portada de la web y la web se recorre en computador y en celular
import { $, $$, quieto, entre, suave, recorrido, bucle } from "../../lib/util.js";
const sec = $(".servida"), mesa = $(".mesa"), pc = $(".pc"), movil = $(".movil"), h1 = $("h1", sec), lema = $(".lema"), cierre = $(".cierre");
const pon = (el, x, y, w, h) => { el.style.width = w + "px"; el.style.height = h + "px"; el.style.transform = `translate(${x}px,${y}px)`; };
// dónde está la foto dentro de la portada real: arriba y alto, sobre el ancho de la captura
const FOTO = { pc: [114 / 1440, 786 / 1440], movil: [93 / 390, (document.documentElement.lang == "en" ? 403.4 : 428.2) / 390] };
let p = recorrido(sec);
bucle(sec, () => {
  p += (recorrido(sec) - p) * (quieto ? 1 : .16);
  const W = innerWidth, H = sec.firstElementChild.clientHeight, chico = W <= 820;
  // tamaños: en computador, las dos pantallas juntas; en celular, solo la del celular
  const libre = H - 64 - (chico ? 236 : 176), pw = Math.min(W * .74, libre * 1.6), ph = pw / 1.6;
  const mh = chico ? Math.min(libre, W * .74 * 844 / 390) : ph * .88, mw = mh * 390 / 844;
  const entra = suave(.42, .54, p), px = (W - pw) / 2 - entra * mw * .3, py = 76, mx = chico ? (W - mw) / 2 : px + pw - mw * .42 + (1 - entra) * W * .5, my = chico ? py : py + ph - mh + 22;
  const marco = suave(.17, .3, p), llega = suave(.04, .3, p), sale = suave(.3, .36, p);
  if (!chico) { pon(pc, px, py, pw, ph); pc.style.opacity = marco; }
  pon(movil, mx, my, mw, mh); movil.style.opacity = chico ? marco : entra > 0 ? 1 : 0;
  const [fy, fh] = chico ? FOTO.movil : FOTO.pc, [bx, bw] = chico ? [mx, mw] : [px, pw], mez = (a, b) => a + (b - a) * llega;
  pon(mesa, mez(0, bx), mez(0, py + fy * bw), mez(W, bw), mez(H, fh * bw));
  mesa.style.opacity = 1 - sale; mesa.style.filter = `brightness(${.62 + .38 * llega})`;
  // las dos capturas se recorren a la vez, cada una a su largo
  const baja = entre((p - .4) / .52);
  for (const m of [pc, movil]) { const i = m.firstElementChild, largo = m.clientWidth * i.getAttribute("height") / i.getAttribute("width"); i.style.transform = `translateY(${-baja * Math.max(0, largo - m.clientHeight)}px)`; }
  sec.style.setProperty("--velo", 1 - suave(0, .14, p));
  h1.style.opacity = 1 - suave(.05, .15, p); h1.style.scale = 1 - llega * .3; lema.style.opacity = 1 - suave(.02, .08, p);
  const c = suave(.34, .42, p); cierre.style.opacity = c; cierre.style.visibility = c > .02 ? "visible" : "hidden";
});
const tonos = () => { const y = sec.getBoundingClientRect().bottom; document.body.classList.toggle("cabeza-escena", y > 40); document.body.classList.toggle("pie-escena", y > innerHeight - 28); };
addEventListener("scroll", tonos, { passive: true }); addEventListener("resize", tonos); tonos();
// sin cursor, cada página se recorre mientras cruza la pantalla
if (!matchMedia("(hover:hover)").matches && !quieto) for (const i of $$(".paginas img")) bucle(i, () => { const r = i.getBoundingClientRect(); i.style.objectPosition = `50% ${entre((innerHeight * .75 - r.top) / (innerHeight * .8)) * 100}%`; });
