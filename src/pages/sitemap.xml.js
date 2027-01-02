import { PROYECTOS } from "../proyectos/index.js";
import { parejas } from "../idioma.js";
export const GET = ({ site }) => new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${parejas(["/", ...PROYECTOS.filter(p => !p.url).map(p => `/${p.id}/`), "/sobre-mi/", "/contacto/"]).flat().map(r => `<url><loc>${new URL(r, site).href}</loc></url>`).join("")}</urlset>`, { headers: { "Content-Type": "application/xml" } });
