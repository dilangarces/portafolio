// Después de construir, pide antes que nada el código y la letra de cada página.
// Sin esto el navegador los descubre tarde y esperan detrás de las fotos.
import { readdirSync, readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";

export default () => ({
  name: "orden-de-carga",
  hooks: {
    "astro:build:done": ({ dir }) => {
      const raiz = fileURLToPath(dir), leer = r => readFileSync(raiz + r, "utf8");
      for (const f of readdirSync(raiz, { recursive: true })) {
        if (!f.endsWith("index.html") || f.includes("juego")) continue;
        const html = leer(f), codigo = new Set(), letras = new Set();
        const sigue = r => { // import normales y dinámicos, en cadena
          for (const [, n] of leer(r).matchAll(/(?:from|import)\s*\(?\s*["'`]\.\/([\w.-]+\.js)["'`]/g)) if (!codigo.has(n)) { codigo.add(n); sigue("_astro/" + n); }
        };
        for (const [, r] of html.matchAll(/<script type="module" src="\/([^"]+)"/g)) sigue(r);
        const hojas = [...html.matchAll(/<link rel="stylesheet" href="\/([^"]+)"/g)].map(m => leer(m[1]));
        for (const [, nombre, u] of hojas.join("").matchAll(/@font-face\{font-family:(\w+);src:url\(([^)]+)\)/g)) if (hojas.some(h => h.replace(/@font-face\{[^}]*\}/g, "").includes(nombre))) letras.add(u);
        const extra = [...letras].map(u => `<link rel="preload" as="font" type="font/woff2" href="${u}" crossorigin>`).join("") + [...codigo].map(n => `<link rel="modulepreload" href="/_astro/${n}">`).join("");
        writeFileSync(raiz + f, html.replace('<link rel="stylesheet"', extra + '<link rel="stylesheet"'));
      }
    }
  }
});
