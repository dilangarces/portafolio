// Orquesta: el teatro se va encendiendo músico por músico hasta que toca toda la banda
import { $, $$, quieto, entre, suave, recorrido, bucle, di } from "../../lib/util.js";
import { MUS, PISTAS } from "./musicos.js";
const sec = $(".sala"), palcos = $$(".palco", sec), todos = $(".todos", sec), h1 = $("h1", sec), lema = $(".lema", sec), turno = $(".turno", sec), accion = $(".accion", sec), son = $(".sonido", sec);
const luz = MUS.map(() => 0), encendido = MUS.map(() => true);
if (!quieto) $$("video", sec).forEach(v => v.play().catch(() => {}));
palcos.forEach((b, i) => b.onclick = () => { encendido[i] = !encendido[i]; b.setAttribute("aria-pressed", encendido[i]); });
const cinta = $(".telon video"), ver = $(".ver");
cinta.onended = () => { cinta.controls = false; ver.hidden = false; cinta.load(); };
ver.onclick = () => { cinta.play().catch(() => {}); cinta.focus(); };
/* Sonido: las cinco pistas en un bucle de ocho compases, sincronizadas entre sí.
   Arranca solo si el navegador lo permite; si no, con el primer clic o tecla. El botón lo quita y lo devuelve. */
const COLA = .1, BUCLE = 32 * 60 / 88, BASE = { Bateria: .4, Bajo: .4 }; // desde el título ya se oye el ritmo
let ctx = null, gan = [], quiere = true, cargando = null;
try { quiere = sessionStorage.sinSonido != "si"; } catch {}
const suena = () => quiere && gan.length > 0 && ctx.state == "running";
const rotula = t => { son.setAttribute("aria-pressed", suena()); $("span", son).textContent = t || (suena() ? di("Quitar sonido", "Turn sound off") : di("Activar sonido", "Turn sound on")); };
const prepara = () => cargando ??= (async () => {
  const bufs = await Promise.all(MUS.map(async m => ctx.decodeAudioData(await (await fetch(PISTAS[m.pista])).arrayBuffer())));
  const t = ctx.currentTime + .05;
  gan = bufs.map(b => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = COLA; s.loopEnd = COLA + BUCLE; g.gain.value = 0; s.connect(g); g.connect(ctx.destination); s.start(t, COLA); return g; });
})();
const libre = () => quiere && !document.hidden && cinta.paused;
async function enciende() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.onstatechange = () => rotula(); }
  ctx.resume().catch(() => {});
  if (ctx.state != "running") await new Promise(r => setTimeout(r, 120));
  if (ctx.state != "running") return; // el navegador espera un gesto
  quita();
  try { if (!gan.length) { rotula(di("Cargando sonido", "Loading sound")); await prepara(); } if (!libre()) ctx.suspend(); rotula(); }
  catch { cargando = null; rotula(di("No se pudo cargar el sonido", "The sound could not load")); }
}
const GESTOS = ["pointerdown", "pointerup", "keydown", "touchend"], gesto = e => { if (!son.contains(e.target) && libre()) enciende(); };
const quita = () => GESTOS.forEach(g => removeEventListener(g, gesto));
GESTOS.forEach(g => addEventListener(g, gesto, { passive: true }));
son.onclick = () => {
  quiere = !suena(); try { sessionStorage.sinSonido = quiere ? "no" : "si"; } catch {}
  if (quiere) { cinta.pause(); enciende(); } else ctx?.suspend();
};
const revisa = () => { if (!ctx) return; if (libre()) ctx.resume(); else ctx.suspend(); };
document.addEventListener("visibilitychange", revisa); cinta.onplay = () => { ver.hidden = true; cinta.controls = true; revisa(); }; cinta.onpause = revisa;
if (quiere) enciende();
bucle(sec, t => {
  const P = recorrido(sec), sale = scrollY - (sec.offsetHeight - innerHeight);
  document.body.classList.toggle("en-escena", scrollY < sec.offsetHeight - 80);
  const final = suave(.78, .9, P), igual = suave(.7, .78, P);
  MUS.forEach((m, i) => {
    const entra = suave(m.entra, m.entra + .07, P), pasa = i < MUS.length - 1 ? suave(MUS[i + 1].entra, MUS[i + 1].entra + .08, P) : 0, on = encendido[i] ? entra : 0;
    luz[i] += (on - luz[i]) * (quieto ? 1 : .16);
    palcos[i].style.flexGrow = 1 + 3.2 * entra * (1 - pasa) * (1 - igual);
    palcos[i].style.setProperty("--l", luz[i]); palcos[i].disabled = entra < .5 || final > .5;
    if (gan[i]) gan[i].gain.setTargetAtTime(Math.max(luz[i], encendido[i] ? BASE[m.pista] || 0 : 0) * (1 - entre(sale / innerHeight)), ctx.currentTime, .06);
  });
  todos.style.clipPath = `inset(${(1 - final) * 50}% ${(1 - final) * 18}%)`; todos.style.visibility = final > .001 ? "visible" : "hidden";
  h1.style.opacity = lema.style.opacity = 1 - suave(.06, .15, P); h1.style.scale = 1 + P * 1.1;
  turno.style.opacity = suave(.89, .95, P); accion.style.setProperty("--f", suave(.86, .95, P));
  $$("i b", son).forEach((b, i) => b.style.scale = `1 ${suena() ? .2 + luz[i] * (.45 + .35 * Math.sin(t * (7 + i * 1.7) + i)) : .15}`);
});
