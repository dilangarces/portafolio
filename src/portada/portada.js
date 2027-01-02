// Portada: galería en el riel, lista y pantalla de carga.
import { $, $$, quieto, entre, bucle, cargaImagen, di } from "../lib/util.js";
// un proyecto puede dibujar su propia pieza con un archivo pieza.js en su carpeta
const PIEZAS = Object.fromEntries(Object.entries(import.meta.glob("../proyectos/*/pieza.js", { eager: true, import: "default" })).map(([k, v]) => [k.split("/")[2], v]));
const raizDoc = document.documentElement;
const guarda = (k, v) => { try { return v === undefined ? sessionStorage[k] : (sessionStorage[k] = v); } catch {} };

let lista = false, mece = () => {}; // mece: el balanceo de entrada, que se repite al irse la pantalla de carga
function ponModo(m) {
  raizDoc.dataset.modo = m;
  $$(".cambio button").forEach(b => b.setAttribute("aria-pressed", b.dataset.modo == m));
  if (m == "galeria" && !lista) { lista = true; montaGaleria(); }
}
$$(".cambio button").forEach(b => b.onclick = () => { guarda("modo", b.dataset.modo); ponModo(b.dataset.modo); });

/* Lista: la foto sigue al cursor */
{
  const l = $(".lista"), f = $(".flota", l);
  const mueve = e => {
    const a = e.target.closest?.("a.fila"); f.classList.toggle("on", !!a && e.pointerType == "mouse"); if (!a) return;
    const b = a.getBoundingClientRect(); if (f.getAttribute("src") != a.dataset.foto) f.src = a.dataset.foto;
    f.style.translate = `${Math.min(e.clientX + 28, innerWidth - 390)}px ${b.bottom + 235 < innerHeight ? b.bottom + 6 : b.top - 231}px`;
  };
  l.addEventListener("pointermove", mueve); l.addEventListener("pointerleave", mueve);
}

/* Galería */
function montaGaleria() {
  const raiz = $(".galeria");
  const pista = $(".pista", raiz), mundo = $(".mundo", raiz), trazo = $(".hilo path", raiz);
  const rot = $(".rotulo", raiz), piezas = $$(".pieza", raiz).map(el => ({ el, ancho: +el.dataset.ancho, alto: +el.dataset.alto, video: $("video", el), cuerpo: $(".cuerpo", el), brazo: $(".soporte", el), carro: $(".soporte b", el), giro: 0, vg: 0, sube: 0, z: 0 }));
  const final = $(".final", raiz);
  // El carrusel es un ciclo: nada se duplica. Cada elemento se coloca en la vuelta más cercana a lo que se ve,
  // y el recorrido tiene VUELTAS de sobra a cada lado; en reposo se vuelve a la del medio sin que se note.
  const VUELTAS = 21, fin = { el: final }, todos = [...piezas, fin];
  let P = 0, H, alto, comba, tira, quietud = 0, dedos = 0, foco = -1, sobre = -1, x = 0, antes = 0, vel = 0, meta = null, t0 = performance.now();

  function mide() {
    H = pista.clientHeight;
    const u = Math.min(H / 760, 1.3) * (innerWidth < 720 ? .72 : 1);
    alto = H * (innerWidth < 820 ? .18 : .115); comba = Math.min(H * .075, innerWidth * .05); tira = 46 * u; // lo que se ve del brazo
    trazo.setAttribute("d", `M0 ${alto}Q${innerWidth / 2} ${alto + comba * 2} ${innerWidth} ${alto}`);
    const aire = 135 * u, talla = innerWidth < 720 ? u : u * .9; // separación entre proyectos y su tamaño
    let cx = innerWidth * (innerWidth < 720 ? .1 : .12);
    for (const o of piezas) {
      const k = Math.min(talla, innerWidth * .8 / o.ancho); // en celular cabe entera, con aire a los lados
      o.w = o.ancho * k; o.h = o.alto * k; o.base = cx + o.w / 2;
      o.el.style.width = o.w + "px"; o.el.style.height = o.h + "px";
      o.el.style.fontSize = 16 * u + "px"; o.brazo.style.setProperty("--s", Math.max(.55, talla)); 
      cx += o.w + aire;
    }
    fin.w = final.offsetWidth; fin.base = cx + 40 + fin.w / 2;
    // una vuelta: hasta el mensaje final más el mismo aire; nunca tan corta que algo deba verse dos veces a la vez
    const primero = piezas[0].base - piezas[0].w / 2, ancho = Math.max(...todos.map(o => o.w));
    P = Math.round(Math.max(cx + 40 + fin.w + Math.max(0, 40 + aire - primero), innerWidth + ancho + 120));
    mundo.style.width = P * VUELTAS + "px";
    todos.forEach(o => { o.k = null; });
  }
  const medio = () => P * (VUELTAS >> 1), resto = v => ((v % P) + P) % P;
  const coloca = () => todos.forEach(o => {
    const k = Math.round((x + innerWidth / 2 - o.base) / P); if (k === o.k) return;
    o.k = k; o.x = o.base + k * P; o.el.style.left = o.x - o.w / 2 + "px";
  });
  // salta a la misma posición en otra vuelta, con todo lo que esté en curso
  const mueveVuelta = d => { pista.scrollLeft += d; antes += d; if (meta != null) meta += d; if (agarre) agarre.s += d; if (dedo) dedo.s += d; };
  let agarre = null, dedo = null, movio = 0;
  mide();
  pista.scrollLeft = medio() + resto(+(guarda("x") || 0)); x = antes = pista.scrollLeft; coloca();
  const redimensiona = () => { const parte = resto(x) / P; mide(); meta = null; pista.scrollLeft = medio() + parte * P; x = antes = pista.scrollLeft; coloca(); };
  // al entrar, las piezas llegan de lado y giran hasta quedar de frente
  mece = () => { if (!quieto) piezas.forEach(o => { o.giro = -46; o.vg = 0; }); };
  mece();

  // La rueda vertical también recorre la galería
  const rueda = e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { meta = null; return; }
    e.preventDefault();
    meta = (meta ?? pista.scrollLeft) + e.deltaY * (e.deltaMode ? 30 : 1.5);
  };
  pista.addEventListener("wheel", rueda, { passive: false });
  // Arrastrar con el mouse
  pista.addEventListener("pointerdown", e => { movio = 0; if (e.pointerType != "mouse" || e.button) return; agarre = { x: e.clientX, s: pista.scrollLeft }; meta = null; });
  const mueve = e => { if (!agarre) return; movio = Math.max(movio, Math.abs(e.clientX - agarre.x)); if (movio > 5) { pista.scrollLeft = agarre.s - (e.clientX - agarre.x) * 1.2; pista.classList.add("arrastra"); } };
  const suelta = () => { if (agarre && movio > 5) meta = pista.scrollLeft + vel * 14; agarre = null; pista.classList.remove("arrastra"); };
  addEventListener("pointermove", mueve); addEventListener("pointerup", suelta); addEventListener("resize", redimensiona);
  for (const t of ["touchstart", "touchend", "touchcancel"]) pista.addEventListener(t, e => { dedos = e.touches.length; if (dedos) meta = null; }, { passive: true });
  // Con el dedo, hacia los lados desplaza el navegador; hacia arriba o abajo se recorre igual, como con la rueda
  pista.addEventListener("touchstart", e => { const t = e.touches[0]; dedo = e.touches.length == 1 ? { x: t.clientX, y: t.clientY, s: pista.scrollLeft, vertical: null } : null; }, { passive: true });
  pista.addEventListener("touchmove", e => {
    if (!dedo) return;
    const t = e.touches[0], dx = t.clientX - dedo.x, dy = t.clientY - dedo.y;
    if (dedo.vertical == null && Math.hypot(dx, dy) > 8) { dedo.vertical = Math.abs(dy) > Math.abs(dx); dedo.y = t.clientY; dedo.s = pista.scrollLeft; }
    if (dedo.vertical) { movio = 99; pista.scrollLeft = dedo.s - (t.clientY - dedo.y) * 1.15; }
  }, { passive: true });
  pista.addEventListener("touchend", () => { if (dedo?.vertical && Math.abs(vel) > 1) meta = pista.scrollLeft + vel * 10; dedo = null; });
  pista.addEventListener("touchcancel", () => { dedo = null; });
  pista.addEventListener("click", e => { if (movio > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
  pista.addEventListener("dragstart", e => e.preventDefault());
  const centra = i => { meta = piezas[i].x - innerWidth / 2; };
  pista.addEventListener("keydown", e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault();
    // el vecino en ese sentido, aunque haya que dar la vuelta
    const c = (meta ?? pista.scrollLeft) + innerWidth / 2, lejos = o => { const r = resto(o.base - c); return Math.min(r, P - r); };
    const i = todos.reduce((m, o, j) => lejos(o) < lejos(todos[m]) ? j : m, 0), n = todos[(i + d + todos.length) % todos.length];
    meta = c + (d > 0 ? resto(n.base - c) : -resto(c - n.base)) - innerWidth / 2;
  });
  const apunta = { x: 0, y: 0 }; // cursor dentro de la pieza, de -1 a 1
  piezas.forEach((o, i) => {
    o.el.addEventListener("pointermove", e => { const r = o.el.getBoundingClientRect(); apunta.x = entre((e.clientX - r.left) / o.w * 2 - 1, -1, 1); apunta.y = entre((e.clientY - r.top - tira) / o.h * 2 - 1, -1, 1); });
    o.el.addEventListener("pointerenter", e => { if (e.pointerType == "mouse") { sobre = i; quieto || o.video?.play().catch(() => {}); } });
    o.el.addEventListener("pointerleave", () => { if (sobre == i) sobre = -1; o.video?.pause(); });
    o.el.addEventListener("focus", () => { if (o.el.matches(":focus-visible")) { sobre = i; centra(i); } });
    o.el.addEventListener("blur", () => { if (sobre == i) sobre = -1; });
    o.pinta = PIEZAS[o.el.dataset.id]?.(o.el);
  });

  bucle(pista, t => {
    const dt = Math.min(.033, (t * 1000 - t0) / 1000); t0 = t * 1000;
    if (meta != null) { const d = meta - pista.scrollLeft; if (Math.abs(d) < 1) meta = null; else pista.scrollLeft += quieto ? d : Math.abs(d * .12) < 1 ? Math.sign(d) : d * .12; }
    quietud = meta == null && !agarre && !dedos && pista.scrollLeft == antes ? quietud + 1 : 0;
    const vuelta = Math.floor(pista.scrollLeft / P), sobra = (VUELTAS >> 1) - vuelta;
    if (sobra && (quietud > 20 || vuelta < 1 || vuelta > VUELTAS - 3)) mueveVuelta(sobra * P);
    x = pista.scrollLeft; coloca(); const v = x - antes; antes = x; vel += (v - vel) * .35;
    // el brazo es rígido: la pieza gira sobre su bisagra. A los lados mira hacia el centro, el recorrido la empuja
    // y vuelve a su sitio con peso, sin rebotar; con el cursor encima se orienta hacia él
    const centro = x + innerWidth / 2; let cerca = 0, dm = 1e9;
    piezas.forEach((o, i) => {
      if (!quieto) {
        const lado = entre((o.x - centro) / (innerWidth * .75), -1, 1), encima = sobre == i;
        const gira = encima ? apunta.x * 9 : -lado * 20 + entre(vel, -45, 45) * .75;
        o.vg += (48 * (gira - o.giro) - 12.5 * o.vg) * dt; o.giro += o.vg * dt;
        o.sube += ((encima ? -apunta.y * 6 : 0) - o.sube) * .1;
      }
      const d = Math.abs(o.x - centro); if (d < dm) { dm = d; cerca = i; }
    });
    const nuevo = sobre >= 0 ? sobre : cerca;
    if (nuevo != foco) {
      foco = nuevo; const p = piezas[foco].el.dataset;
      $("strong", rot).textContent = p.nombre; $("span", rot).textContent = `${foco + 1} ${di("de", "of")} ${piezas.length}. ${p.tipo}`;
      if (!quieto) rot.animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "ease-out" });
    }
    const enFinal = Math.abs(centro - fin.x) < fin.w / 2 + 40; rot.classList.toggle("no", enFinal);
    piezas.forEach((o, i) => {
      o.z += ((sobre == i ? 1 : 0) - o.z) * (quieto ? 1 : .13);
      // el carro va en su punto del riel y toma su inclinación; el brazo y la pieza quedan a plomo
      const riel = px => { const q = entre(px / innerWidth * 2 - 1, -1.6, 1.6); return alto + comba * (1 - q * q); };
      const px = o.x - x, y = riel(px), largo = tira + o.z * 18; // con el cursor encima, baja por el brazo
      o.el.style.transform = `translateY(${y}px)`;
      o.carro.style.rotate = Math.atan2(riel(px + 20) - riel(px - 20), 40) + "rad";
      o.brazo.style.height = largo + 40 + "px";
      o.cuerpo.style.transform = `translateY(${largo}px) perspective(1500px) rotateX(${o.sube}deg) rotateY(${o.giro}deg)`;
      if (o.pinta && Math.abs(o.x - centro) < innerWidth) o.pinta();
    });
  });
  addEventListener("pagehide", () => guarda("x", resto(x)));
}

ponModo(raizDoc.dataset.modo);

/* Carga: el porcentaje es real, cuenta las imágenes de la portada, pero nunca va más rápido que MINIMO
   para que se alcance a ver. Con la salida (.65 s) suma menos de 2 s. Solo sale en la primera visita. */
const MINIMO = 1200, c = $("#carga");
if (raizDoc.classList.contains("cargado")) c.remove();
else (async () => {
  const n = $("b", c), fotos = [...new Set($$(".fila").map(a => a.dataset.foto).filter(Boolean))], inicio = performance.now(); let hechos = 0, visto = 0;
  fotos.forEach(s => cargaImagen(s).catch(() => {}).then(() => hechos++));
  await new Promise(fin => (function sube() {
    // el mínimo cuenta desde que la pantalla se pintó, no desde que terminó la descarga
    const lleva = performance.now() - (performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? inicio);
    const real = hechos / fotos.length * 100; visto = Math.min(visto + (real - visto) * .09 + .2, real);
    n.textContent = Math.round(Math.min(visto, lleva / (MINIMO - 200) * 100)); // llega a 100 un momento antes de salir
    lleva >= MINIMO && (visto > 99.4 || performance.now() > 9000) ? fin() : requestAnimationFrame(sube);
  })());
  guarda("cargado", 1); mece(); c.classList.add("fuera"); setTimeout(() => c.remove(), quieto ? 0 : 700);
})();
