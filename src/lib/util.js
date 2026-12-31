// Utilidades que comparten las páginas en el navegador.
export const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
export const di = (es, en) => document.documentElement.lang == "en" ? en : es; // texto según el idioma de la página
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const entre = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (a, b, x) => { x = entre((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const cargaImagen = s => new Promise((r, e) => { const i = new Image; i.onload = () => r(i); i.onerror = e; i.src = s; });
// Cuánto se ha recorrido de una sección alta con escena fija, de 0 a 1
export const recorrido = sec => entre(scrollY / (sec.offsetHeight - innerHeight));

// Bucle de dibujo que se salta lo que no se ve.
export function bucle(el, pinta) {
  let vivo = true, visible = true;
  const ob = new IntersectionObserver(e => visible = e.at(-1).isIntersecting);
  ob.observe(el);
  requestAnimationFrame(function cuadro(t) {
    if (!vivo) return;
    if (visible) pinta(t / 1000);
    requestAnimationFrame(cuadro);
  });
  return () => { vivo = false; ob.disconnect(); };
}
// Baja la resolución de una escena si el equipo no alcanza a dibujarla fluida.
export function ritmo(cambia, niveles = [1, .75, .55]) {
  let i = 0, antes = 0, lentos = 0, n = 0;
  return t => {
    const d = t - antes; antes = t; if (d > .25 || i >= niveles.length - 1) return;
    n++; if (d > 1 / 40) lentos++;
    if (n == 90) { if (lentos > 45) cambia(niveles[++i]); n = lentos = 0; }
  };
}
