// Orquesta: el teatro se va encendiendo músico por músico hasta que toca toda la banda
import { $, $$, quieto, entre, suave, recorrido, bucle } from "../../lib/util.js";
import { MUS, PISTAS } from "./musicos.js";
const sec = $(".sala"), palcos = $$(".palco", sec), todos = $(".todos", sec), h1 = $("h1", sec), lema = $(".lema", sec), dir = $(".diriges", sec), son = $(".sonido", sec);
const luz = MUS.map(() => 0), encendido = MUS.map(() => true);
if (!quieto) $$("video", sec).forEach(v => v.play().catch(() => {}));
palcos.forEach((b, i) => b.onclick = () => { encendido[i] = !encendido[i]; b.setAttribute("aria-pressed", encendido[i]); });
/* Canción: suena desde SoundCloud, en la cuenta de sus intérpretes, y se carga solo cuando la persona la pide */
const can = $(".cancion", sec);
$("button", can).onclick = () => {
  const f = document.createElement("iframe");
  f.title = "Colombia Tierra Querida, de Ambar Soluciones Musicales, en SoundCloud"; f.allow = "autoplay"; f.src = can.dataset.src;
  can.replaceChildren(f); f.focus();
};
/* Sonido: las cuatro pistas del juego en un bucle de seis compases */
let ctx = null, gan = [], suena = false, cargando = null;
const rotula = t => { son.setAttribute("aria-pressed", suena); $("span", son).textContent = t || (suena ? "Quitar sonido" : "Activar sonido"); };
const prepara = () => cargando ??= (async () => {
  const bufs = await Promise.all(MUS.map(async m => ctx.decodeAudioData(await (await fetch(PISTAS[m.pista])).arrayBuffer())));
  const t = ctx.currentTime + .05;
  gan = bufs.map(b => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = 15.258; g.gain.value = 0; s.connect(g); g.connect(ctx.destination); s.start(t); return g; });
})();
if (son) son.onclick = async () => {
  if (suena) { suena = false; rotula(); ctx.suspend(); return; }
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  try { rotula(gan.length ? "" : "Cargando sonido"); await ctx.resume(); await prepara(); suena = true; rotula(); }
  catch { cargando = null; rotula("No se pudo cargar el sonido"); }
};
bucle(sec, t => {
  const P = recorrido(sec), sale = scrollY - (sec.offsetHeight - innerHeight);
  document.body.classList.toggle("en-escena", scrollY < sec.offsetHeight - 80);
  const final = suave(.78, .9, P), igual = suave(.7, .78, P);
  MUS.forEach((m, i) => {
    const entra = suave(m.entra, m.entra + .07, P), pasa = i < 3 ? suave(MUS[i + 1].entra, MUS[i + 1].entra + .08, P) : 0, on = encendido[i] ? entra : 0;
    luz[i] += (on - luz[i]) * (quieto ? 1 : .16);
    palcos[i].style.flexGrow = 1 + 3.2 * entra * (1 - pasa) * (1 - igual);
    palcos[i].style.setProperty("--l", luz[i]); palcos[i].disabled = entra < .5 || final > .5;
    if (gan[i]) gan[i].gain.setTargetAtTime(Math.max(luz[i], i ? 0 : encendido[0] ? .25 : 0) * (1 - entre(sale / innerHeight)), ctx.currentTime, .06);
  });
  todos.style.clipPath = `inset(${(1 - final) * 50}% ${(1 - final) * 18}%)`; todos.style.visibility = final > .001 ? "visible" : "hidden";
  h1.style.opacity = lema.style.opacity = 1 - suave(.06, .15, P); h1.style.scale = 1 + P * 1.1;
  dir.style.opacity = suave(.89, .95, P); dir.inert = P < .9;
  if (son) $$("i b", son).forEach((b, i) => b.style.scale = `1 ${suena ? .2 + luz[i] * (.45 + .35 * Math.sin(t * (7 + i * 1.7) + i)) : .15}`);
});
