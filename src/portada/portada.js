// Portada: galería en el riel, lista y pantalla de carga.
import { $, $$, quieto, entre, bucle, cargaImagen } from "../lib/util.js";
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
  const rot = $(".rotulo", raiz), piezas = $$(".pieza", raiz).map(el => ({ el, ancho: +el.dataset.ancho, alto: +el.dataset.alto, video: $("video", el), cuerpo: $(".cuerpo", el), pinzas: $$(".pinza", el), ang: 0, va: 0, z: 0 }));
  const final = $(".final", raiz);
  let W, H, alto, comba, tira, borde, foco = -1, sobre = -1, x = 0, antes = 0, vel = 0, meta = null, t0 = performance.now();

  function mide() {
    H = pista.clientHeight;
    const u = Math.min(H / 760, 1.3) * (innerWidth < 720 ? .72 : 1);
    alto = H * (innerWidth < 820 ? .18 : .115); comba = Math.min(H * .075, innerWidth * .05); tira = 24 * u; borde = 20 * u; // largo de cada tira y su distancia a la esquina
    trazo.setAttribute("d", `M0 ${alto}Q${innerWidth / 2} ${alto + comba * 2} ${innerWidth} ${alto}`);
    let cx = innerWidth * (innerWidth < 720 ? .1 : .12);
    for (const o of piezas) {
      const k = Math.min(u, innerWidth * .8 / o.ancho); // en celular cabe entera, con sus dos sujeciones
      o.w = o.ancho * k; o.h = o.alto * k; o.x = cx + o.w / 2;
      o.el.style.width = o.w + "px"; o.el.style.height = o.h + "px"; o.el.style.left = cx + "px";
      o.el.style.fontSize = 16 * u + "px"; o.pinzas[0].style.left = borde + "px"; o.pinzas[1].style.left = o.w - borde + "px";
      cx += o.w + 90 * u;
    }
    final.style.left = cx + 40 + "px";
    W = cx + final.offsetWidth + innerWidth * .18;
    mundo.style.width = W + "px";
  }
  mide();
  const guardado = +(guarda("x") || 0); pista.scrollLeft = guardado; x = antes = guardado;
  // al entrar, las piezas se balancean un poco
  mece = () => { if (!quieto) piezas.forEach(o => { o.va = 1.6; }); };
  mece();

  // La rueda vertical también recorre la galería
  const rueda = e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { meta = null; return; }
    e.preventDefault();
    meta = entre((meta ?? pista.scrollLeft) + e.deltaY * (e.deltaMode ? 30 : 1.5), 0, W - innerWidth);
  };
  pista.addEventListener("wheel", rueda, { passive: false });
  // Arrastrar con el mouse
  let agarre = null, movio = 0;
  pista.addEventListener("pointerdown", e => { movio = 0; if (e.pointerType != "mouse" || e.button) return; agarre = { x: e.clientX, s: pista.scrollLeft }; meta = null; });
  const mueve = e => { if (!agarre) return; movio = Math.max(movio, Math.abs(e.clientX - agarre.x)); if (movio > 5) { pista.scrollLeft = agarre.s - (e.clientX - agarre.x) * 1.2; pista.classList.add("arrastra"); } };
  const suelta = () => { if (agarre && movio > 5) meta = entre(pista.scrollLeft + vel * 14, 0, W - innerWidth); agarre = null; pista.classList.remove("arrastra"); };
  addEventListener("pointermove", mueve); addEventListener("pointerup", suelta); addEventListener("resize", mide);
  pista.addEventListener("click", e => { if (movio > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
  pista.addEventListener("dragstart", e => e.preventDefault());
  const centra = i => { const o = piezas[i]; if (o) meta = entre(o.x - innerWidth / 2, 0, W - innerWidth); };
  pista.addEventListener("keydown", e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const n = foco + d;
    if (n >= piezas.length) meta = W - innerWidth; else centra(Math.max(0, n));
  });
  piezas.forEach((o, i) => {
    o.el.addEventListener("pointerenter", e => { if (e.pointerType == "mouse") { sobre = i; quieto || o.video?.play().catch(() => {}); } });
    o.el.addEventListener("pointerleave", () => { if (sobre == i) sobre = -1; o.video?.pause(); });
    o.el.addEventListener("focus", () => { if (o.el.matches(":focus-visible")) { sobre = i; centra(i); } });
    o.el.addEventListener("blur", () => { if (sobre == i) sobre = -1; });
    o.pinta = PIEZAS[o.el.dataset.id]?.(o.el);
  });

  bucle(pista, t => {
    const dt = Math.min(.033, (t * 1000 - t0) / 1000); t0 = t * 1000;
    if (meta != null) { const d = meta - pista.scrollLeft; if (Math.abs(d) < 1) meta = null; else pista.scrollLeft += quieto ? d : Math.abs(d * .12) < 1 ? Math.sign(d) : d * .12; }
    x = pista.scrollLeft; const v = x - antes; antes = x; const ac = v - vel; vel += (v - vel) * .35;
    // las dos tiras se mecen a la vez: la pieza se desplaza, pero no gira sobre un punto
    const centro = x + innerWidth / 2; let cerca = 0, dm = 1e9;
    piezas.forEach((o, i) => {
      if (!quieto) {
        o.va += (-26 * o.ang - 4 * o.va + Math.sin(t * .8 + i * 1.7) * 1.1) * dt - entre(ac, -40, 40) * .022;
        o.ang = entre(o.ang + o.va * dt, -.4, .4);
      }
      const d = Math.abs(o.x - centro); if (d < dm) { dm = d; cerca = i; }
    });
    const nuevo = sobre >= 0 ? sobre : cerca;
    if (nuevo != foco) {
      foco = nuevo; const p = piezas[foco].el.dataset;
      $("strong", rot).textContent = p.nombre; $("span", rot).textContent = `${foco + 1} de ${piezas.length}. ${p.tipo}`;
      if (!quieto) rot.animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "ease-out" });
    }
    const enFinal = centro > final.offsetLeft - 40; rot.classList.toggle("no", enFinal);
    piezas.forEach((o, i) => {
      o.z += ((sobre == i ? 1 : 0) - o.z) * (quieto ? 1 : .13);
      // cada sujeción va en su punto del riel; la inclinación sale de la curva
      const riel = px => { const q = entre(px / innerWidth * 2 - 1, -1.6, 1.6); return alto + comba * (1 - q * q); };
      const m = o.w / 2 - borde, a = riel(o.x - x - m), b = riel(o.x - x + m), largo = tira + o.z * 20; // con el cursor encima, baja
      o.el.style.transform = `translateY(${(a + b) / 2}px) rotate(${Math.atan2(b - a, m * 2)}rad)`;
      o.cuerpo.style.transform = `translate(${-Math.sin(o.ang) * largo}px,${Math.cos(o.ang) * largo}px)`;
      for (const p of o.pinzas) { p.style.height = largo + 5 + "px"; p.style.transform = `rotate(${o.ang}rad)`; }
      if (o.pinta && Math.abs(o.x - centro) < innerWidth) o.pinta();
    });
  });
  addEventListener("pagehide", () => guarda("x", x));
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
