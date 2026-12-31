import { entre, suave, di } from "../../lib/util.js";
// Canción de muestra: tres partes de 12 segundos, compuestas con código.
// Sirve igual con sonido o sin él: las ondas salen de las mismas notas.
export const EMOCIONES = {
  triste:  { nombre: di("Triste", "Sad"), manchas: ["#0B1F3A", "#1F4E8C", "#2B5FA8", "#7AA8E0"], onda: "#FFD27A", tempo: 64 },
  neutral: { nombre: "Neutral", manchas: ["#4C5F78", "#92A6C4", "#7d8a86", "#B7A98F"], onda: "#FFAFD2", tempo: 88 },
  alegre:  { nombre: di("Alegre", "Happy"), manchas: ["#C42500", "#FF9500", "#FFD700", "#FF3D7A"], onda: "#7ED8FF", tempo: 120 }
};
export const Cancion = (() => {
  const LARGO = 36, B = 32, ev = [], nota = n => 440 * 2 ** ((n - 69) / 12);
  const pon = (t, n, dur, g, tipo) => ev.push({ t, f: nota(n), dur, g, tipo, b: entre((n - 28) / 72) * (B - 1) });
  const parte = (t0, bpm, acordes, estilo) => {
    const p = 60 / bpm, total = Math.floor(12 / p);
    for (let i = 0; i < total; i++) {
      const a = acordes[Math.floor(i / 4) % acordes.length], t = t0 + i * p;
      if (i % 4 == 0) { pon(t, a[0] - 24, p * 3.6, .5, "bajo"); a.forEach(n => pon(t, n, p * 4, .15, "colchon")); }
      pon(t, a[i % a.length] + 12, p * 1.6, .26, "tecla");
      if (estilo > 0) { pon(t + p / 2, a[(i + 2) % a.length] + 12, p, .2, "tecla"); if (i % 2) pon(t, 96, .09, .1, "aire"); }
      if (estilo > 1) { pon(t, 33, .2, .7, "golpe"); pon(t + p / 2, 98, .07, .12, "aire"); pon(t + p * .75, a[(i + 1) % a.length] + 24, p * .6, .13, "tecla"); }
    }
  };
  parte(0, 64, [[57, 60, 64], [53, 57, 60], [50, 57, 65]], 0);
  parte(12, 88, [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], 1);
  parte(24, 120, [[62, 66, 69], [57, 61, 64], [59, 62, 66], [55, 59, 62]], 2);
  ev.sort((a, b) => a.t - b.t);
  let ctx = null, sal = null, reloj = null, hasta = 0, base = 0, suena = false;
  const ahora = () => (suena && ctx.state == "running" ? ctx.currentTime : performance.now() / 1000) - base;
  const pos = () => ((ahora() % LARGO) + LARGO) % LARGO;
  function toca(e, t) {
    const g = ctx.createGain(), fin = t + Math.max(.08, e.dur); g.connect(sal);
    const ataque = e.tipo == "colchon" ? .5 : .006;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(e.g * .4, t + ataque); g.gain.exponentialRampToValueAtTime(.0004, fin + .15);
    let o;
    if (e.tipo == "aire") {
      o = ctx.createBufferSource(); const b = ctx.createBuffer(1, ctx.sampleRate * .1, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      o.buffer = b; const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6500; o.connect(f); f.connect(g);
    } else {
      o = ctx.createOscillator(); o.type = { bajo: "triangle", colchon: "sine", tecla: "triangle", golpe: "sine" }[e.tipo]; o.frequency.setValueAtTime(e.tipo == "golpe" ? 130 : e.f, t);
      if (e.tipo == "golpe") o.frequency.exponentialRampToValueAtTime(42, t + .12); o.connect(g);
    }
    o.start(t); o.stop(fin + .2);
  }
  function agenda() {
    const lim = ahora() + .5;
    while (hasta < lim) {
      const v = Math.floor(hasta / LARGO), p = hasta - v * LARGO, trozo = Math.min(lim - hasta, LARGO - p) + 1e-6;
      for (const e of ev) if (e.t >= p && e.t < p + trozo) toca(e, Math.max(ctx.currentTime, base + v * LARGO + e.t));
      hasta += trozo;
    }
  }
  return {
    LARGO, B, pos,
    emocionEn: t => t < 12 ? "triste" : t < 24 ? "neutral" : "alegre",
    // mezcla de colores en los cambios de parte
    niveles(t, sal = new Float32Array(B)) {
      sal.fill(.015);
      for (const e of ev) {
        const d = t - e.t; if (d < 0) break; if (d > e.dur + .4) continue;
        const n = e.g * (e.tipo == "colchon" ? Math.min(1, d * 2) * .6 : 1) * Math.exp(-d * 2.6 / Math.max(.12, e.dur));
        const an = e.tipo == "aire" || e.tipo == "golpe" ? 3.2 : 1.15;
        for (let k = Math.max(0, e.b - 8 | 0); k < Math.min(B, e.b + 9); k++) sal[k] += n * Math.exp(-((k - e.b) ** 2) / (2 * an * an)) * 1.35;
        if (e.tipo == "tecla") { const h = e.b + 5.3; for (let k = h - 2 | 0; k < Math.min(B, h + 3); k++) sal[k] += n * .35 * Math.exp(-((k - h) ** 2) / 2); }
      }
      for (let k = 0; k < B; k++) sal[k] = Math.min(1, sal[k]);
      return sal;
    },
    get suena() { return suena; },
    async activa() {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (!sal) { sal = ctx.createDynamicsCompressor(); const g = ctx.createGain(); g.gain.value = .8; sal.connect(g); g.connect(ctx.destination); }
      await ctx.resume(); const p = pos(); base = ctx.currentTime - p; hasta = p; suena = true; agenda(); reloj = setInterval(agenda, 150);
    },
    calla() { if (!suena) return; const p = pos(); suena = false; clearInterval(reloj); base = performance.now() / 1000 - p; ctx.close(); ctx = sal = null; }
  };
})();

const rgbDe = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mezclaRgb = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
// Colores de la emoción actual, con un cambio gradual de 1,6 segundos
export function coloresEn(t) {
  const L = Cancion.LARGO, a = EMOCIONES[Cancion.emocionEn((t - 1.6 + L) % L)], b = EMOCIONES[Cancion.emocionEn(t)], k = suave(0, 1.6, t % 12);
  return { manchas: b.manchas.map((c, i) => mezclaRgb(rgbDe(a.manchas[i]), rgbDe(c), k)), onda: mezclaRgb(rgbDe(a.onda), rgbDe(b.onda), k) };
}
// El show: manchas de luz y una onda de partículas, como en visualizacion/index.html
export function pintaShow(x, w, h, t, n) {
  const col = coloresEn(t), fuerza = n.reduce((a, b) => a + b, 0) / n.length, css = (c, a) => `rgba(${c.map(Math.round)},${a})`;
  x.globalCompositeOperation = "source-over"; x.fillStyle = "#020204"; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = "screen";
  for (let i = 0; i < 7; i++) {
    const c = col.manchas[i % 4], r = h * (.38 + .1 * Math.sin(i * 2.1) + fuerza * 1.1), px = w * (.5 + .44 * Math.sin(t * .17 * (1 + i * .13) + i * 2.4)), py = h * (.5 + .4 * Math.cos(t * .21 + i * 1.9));
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, css(c, .8)); g.addColorStop(.5, css(c, .32)); g.addColorStop(1, css(c, 0)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  x.globalCompositeOperation = "lighter";
  const m = Math.round(w / 3.4);
  for (let i = 0; i < m; i++) {
    const u = i / (m - 1), b = Math.abs(u - .5) * 2 * 30, k = b | 0, f = b - k, niv = n[k] * (1 - f) + n[Math.min(31, k + 1)] * f, am = h * .46 * niv * (1 - u * (1 - u) * 0) + 1.5;
    for (let j = 0; j < 5; j++) { const s = Math.sin(i * 12.9 + j * 78.2) * 43758.5, z = s - Math.floor(s), y = h / 2 + (z * 2 - 1) * am; x.fillStyle = css(col.onda, .35 + .6 * (1 - Math.abs(z * 2 - 1))); x.fillRect(u * w, y, 2, 2); }
  }
  return col;
}
