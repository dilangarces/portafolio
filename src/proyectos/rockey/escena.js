// Rockey: la cámara baja del estadio hasta la ranura y termina en el juego
import { $, quieto, entre, suave, recorrido, bucle, di } from "../../lib/util.js";
import { M } from "./medios.js";
const N = 120, sec = $(".bajada"), c = $("canvas", sec), x = c.getContext("2d"), cerca = $(".cerca", sec), h1 = $("h1", sec), f1 = $(".f1", sec), f2 = $(".f2", sec);

/* Bajada: 120 cuadros grabados con el motor del juego. Los archivos se guardan comprimidos
   y solo quedan abiertos los cercanos al que se ve, para no llenar la memoria. */
const grande = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 2) > 1500 && innerWidth > 820;
const todos = import.meta.glob("./medios/vuelo*/*.webp", { eager: true, query: "?url", import: "default" });
const urls = Object.keys(todos).filter(k => k.includes(grande ? "/vuelo/" : "/vuelo-m/")).sort().map(k => todos[k]);
const datos = Array(N), abiertos = new Map(), CERCA = 9;
// primero un cuadro de cada ocho, para que el recorrido funcione desde el inicio; después el resto
const orden = [...new Set([8, 4, 2, 1].flatMap(p => Array.from({ length: Math.ceil(N / p) }, (_, i) => i * p)))];
let k = 0, puesto = "";
const baja = async () => { while (orden.length) { const i = orden.shift(); try { datos[i] = await (await fetch(urls[i])).blob(); if (Math.abs(i - k) <= CERCA) abre(i); } catch {} } };
for (let i = 0; i < 6; i++) baja();
function abre(i) {
  if (!datos[i] || abiertos.has(i)) return;
  abiertos.set(i, null); createImageBitmap(datos[i]).then(b => { if (abiertos.has(i)) abiertos.set(i, b); else b.close(); }, () => abiertos.delete(i));
}
function cuadro(i) { // el cuadro pedido o el más cercano que ya está abierto
  for (const j of abiertos.keys()) if (Math.abs(j - i) > CERCA + 8) { abiertos.get(j)?.close(); abiertos.delete(j); }
  for (let d = 0; d <= CERCA; d++) { abre(i + d); abre(i - d); }
  let mejor = -1; for (const [j, b] of abiertos) if (b && (mejor < 0 || Math.abs(j - i) < Math.abs(mejor - i))) mejor = j;
  if (mejor < 0 || Math.abs(mejor - i) > 3) { let g = -1; for (let j = 0; j < N; j++) if (datos[j] && (g < 0 || Math.abs(j - i) < Math.abs(g - i))) g = j; if (g >= 0) abre(g); }
  return mejor;
}
if (!grande) { cerca.src = M.discos; }
bucle(sec, () => {
  const P = recorrido(sec);
  const meta = P < .34 ? P / .34 * 27 : 27 + entre((P - .34) / .5) * (N - 28); k += (meta - k) * (quieto ? 1 : .2);
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.min(c.clientWidth * d, 2560) | 0, h = w * c.clientHeight / c.clientWidth | 0, i = cuadro(Math.round(k)), clave = i + "/" + w + "/" + h;
  if (i >= 0 && clave != puesto) {
    puesto = clave; if (c.width != w || c.height != h) { c.width = w; c.height = h; x.imageSmoothingQuality = "high"; }
    const b = abiertos.get(i), z = Math.max(w / b.width, h / b.height); x.drawImage(b, (w - b.width * z) / 2, (h - b.height * z) / 2, b.width * z, b.height * z);
  }
  const fin = suave(.85, .93, P); cerca.style.opacity = fin;
  if (!quieto) { if (fin > 0 && cerca.paused) cerca.play().catch(() => {}); else if (!fin && !cerca.paused) cerca.pause(); }
  h1.style.opacity = 1 - suave(.06, .15, P); h1.style.scale = 1 + P * 1.6;
  f1.style.opacity = suave(.15, .2, P) * (1 - suave(.27, .32, P)); f2.style.opacity = suave(.34, .38, P) * (1 - suave(.56, .62, P));
});

/* El juego se abre en el mismo cuadro del video. Solo con voz y solo en Chrome de computador. */
const par = $(".partida"), cua = $(".cuadro", par), ve = $("video", cua), bt = $(".jugar", par), av = $(".solo-chrome", par);
const chrome = !!window.chrome && !matchMedia("(pointer:coarse)").matches; bt.hidden = !chrome; av.hidden = chrome;
let marco = null, visto = false, espera;
bt.onclick = () => {
  if (marco) { marco.remove(); marco = null; bt.textContent = di("Jugar con la voz", "Play with your voice"); par.classList.remove("jugando"); tonos(); quieto || ve.play().catch(() => {}); return; }
  marco = document.createElement("iframe"); marco.src = "/rockey/juego/?directo"; marco.title = di("Rockey, el juego", "Rockey, the game"); marco.allow = "microphone; autoplay; fullscreen";
  marco.onload = () => marco?.focus(); cua.append(marco); ve.pause(); bt.textContent = di("Volver al video", "Back to the video"); par.classList.add("jugando"); par.scrollIntoView({ behavior: quieto ? "auto" : "smooth" });
};
// mientras se ve el video se adelanta la descarga, para que "Jugar" responda rápido
const adelanta = () => {
  if (visto || !chrome || navigator.connection?.saveData) return; visto = true;
  for (const a of ["models/stadium.glb", "models/platform.glb", "models/pellet.glb", "models/jumbotron.glb", "models/vosk-model-small-es-0.42.tar.gz"]) fetch("/rockey/juego/" + a, { priority: "low" }).then(r => r.blob()).catch(() => {});
};
new IntersectionObserver(e => {
  const s = e.at(-1).isIntersecting; clearTimeout(espera); if (s) espera = setTimeout(adelanta, 1200);
  if (quieto || marco) return; s ? ve.play().catch(() => {}) : ve.pause();
}, { threshold: .4 }).observe(par);
hieloVivo($(".hielo"));

/* Encabezado y pie: blancos sobre el estadio, oscuros sobre el hielo.
   Cada uno cambia cuando el hielo le llega, y también en las pantallas claras del juego. */
const info = $(".info"), tonos = () => {
  const y = info.getBoundingClientRect().top, claro = !!marco?.contentDocument?.querySelector("#start-screen.show"), cubre = claro && y > innerHeight * .5;
  document.body.classList.toggle("en-escena", y > 40);
  document.body.classList.toggle("cabeza-hielo", y <= 40 || cubre && par.getBoundingClientRect().top < 40);
  document.body.classList.toggle("pie-hielo", y < innerHeight - 28 || cubre && par.getBoundingClientRect().top < innerHeight - 28);
};
addEventListener("scroll", tonos, { passive: true }); addEventListener("resize", tonos); setInterval(() => marco && tonos(), 250); tonos();

// Pista de hielo con rayones y discos que el cursor empuja
function hieloVivo(c) {
  const x = c.getContext("2d"), base = document.createElement("canvas"), b = base.getContext("2d"); let W, H, D;
  let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mide = () => {
    D = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; c.width = base.width = W * D; c.height = base.height = H * D; b.setTransform(D, 0, 0, D, 0, 0); s = 7;
    const g = b.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#eaf2f7"); g.addColorStop(.5, "#d5e2eb"); g.addColorStop(1, "#e6eff5"); b.fillStyle = g; b.fillRect(0, 0, W, H);
    b.globalAlpha = .5; b.lineWidth = 26; b.strokeStyle = "#2f66b8"; b.beginPath(); b.moveTo(W * .12, -20); b.lineTo(W * .05, H + 20); b.stroke();
    b.lineWidth = 9; b.strokeStyle = "#cf3440"; b.beginPath(); b.ellipse(W * .79, H * .72, H * .5, H * .44, 0, 0, 7); b.stroke(); b.beginPath(); b.ellipse(W * .79, H * .72, 17, 15, 0, 0, 7); b.fillStyle = "#cf3440"; b.fill();
    b.globalAlpha = 1;
    for (let i = 0; i < 230; i++) { const px = az() * W, py = az() * H, l = 40 + az() * 260, a = az() * 6.3, k = (az() - .5) * l; b.strokeStyle = az() > .4 ? `rgba(255,255,255,${.25 + az() * .5})` : `rgba(90,125,150,${.08 + az() * .16})`; b.lineWidth = .5 + az() * 1.3; b.beginPath(); b.moveTo(px, py); b.quadraticCurveTo(px + Math.cos(a) * l / 2 - Math.sin(a) * k, py + Math.sin(a) * l / 2 + Math.cos(a) * k, px + Math.cos(a) * l, py + Math.sin(a) * l); b.stroke(); }
  };
  mide(); addEventListener("resize", mide);
  const R = 21, dis = Array.from({ length: 9 }, () => ({ x: (.04 + az() * .92) * W, y: (.12 + az() * .78) * H, vx: (az() - .5) * 60, vy: (az() - .5) * 60 }));
  let m = null; const mueve = e => { const n = { x: e.clientX, y: e.clientY, t: e.timeStamp }; if (m) for (const d of dis) { const dx = d.x - n.x, dy = d.y - n.y, l = Math.hypot(dx, dy); if (l < R + 26) { const v = Math.min(900, Math.hypot(n.x - m.x, n.y - m.y) / Math.max(1, n.t - m.t) * 1000); d.vx += dx / (l || 1) * v * .4; d.vy += dy / (l || 1) * v * .4; } } m = n; };
  addEventListener("pointermove", mueve);
  let t0 = 0, sc = scrollY;
  bucle(c, t => {
    const dt = Math.min(.03, t - t0); t0 = t; const ds = scrollY - sc; sc = scrollY;
    if (!quieto) for (const d of dis) { d.vy -= ds * .9; d.x += d.vx * dt; d.y += d.vy * dt; const f = Math.exp(-.55 * dt); d.vx *= f; d.vy *= f; if (d.x < R || d.x > W - R) { d.vx *= -.8; d.x = entre(d.x, R, W - R); } if (d.y < 64 + R || d.y > H - R - 56) { d.vy *= -.8; d.y = entre(d.y, 64 + R, H - R - 56); } }
    for (let i = 0; i < dis.length; i++) for (let j = 0; j < i; j++) { const a = dis[i], q = dis[j], dx = a.x - q.x, dy = a.y - q.y, l = Math.hypot(dx, dy) || 1; if (l < R * 2) { const nx = dx / l, ny = dy / l, k = (a.vx - q.vx) * nx + (a.vy - q.vy) * ny, e = (R * 2 - l) / 2; a.x += nx * e; a.y += ny * e; q.x -= nx * e; q.y -= ny * e; if (k < 0) { a.vx -= k * nx; a.vy -= k * ny; q.vx += k * nx; q.vy += k * ny; } } }
    x.setTransform(D, 0, 0, D, 0, 0); x.drawImage(base, 0, 0, W, H);
    for (const d of dis) {
      x.fillStyle = "#20405a38"; x.beginPath(); x.ellipse(d.x + 5, d.y + 15, R * 1.02, R * .72, 0, 0, 7); x.fill();
      x.fillStyle = "#0c0e11"; x.beginPath(); x.ellipse(d.x, d.y + 9, R, R * .7, 0, 0, Math.PI); x.lineTo(d.x - R, d.y); x.ellipse(d.x, d.y, R, R * .7, 0, Math.PI, 0, true); x.fill(); x.fillRect(d.x - R, d.y, R * 2, 9);
      const g = x.createLinearGradient(d.x - R, d.y - R, d.x + R, d.y + R); g.addColorStop(0, "#454b52"); g.addColorStop(1, "#16191d"); x.fillStyle = g; x.beginPath(); x.ellipse(d.x, d.y, R, R * .7, 0, 0, 7); x.fill();
    }
  });
}
