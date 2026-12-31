// Dos idiomas: el español vive en / y el inglés en /en/. Cada texto lleva sus dos versiones juntas: t("Hola", "Hi").
import { PROYECTOS } from "./proyectos/index.js";
const EN = { "/sobre-mi/": "/en/about/", "/contacto/": "/en/contact/" };
const aIngles = r => EN[r] ?? "/en" + r, aEspanol = r => Object.keys(EN).find(k => EN[k] == r) ?? r.replace(/^\/en\//, "/");
export function idioma(Astro) {
  const aqui = Astro.url.pathname.replace(/(index)?\.html$/, "").replace(/\/?$/, "/"), en = aqui.startsWith("/en/");
  const proyectos = PROYECTOS.map(p => en ? { ...p, ...p.en } : p);
  return { en, t: (es, ingles) => en ? ingles : es, ruta: r => en ? aIngles(r) : r, aqui, otra: en ? aEspanol(aqui) : aIngles(aqui), proyectos };
}
export const parejas = rutas => rutas.map(r => [r, aIngles(r)]);
