// Sube al hosting solo los archivos que cambiaron, por FTP cifrado.
// Para otro sitio basta con copiar esta carpeta y cambiar config.json.
// Uso: node publicar/subir.mjs [--ensayo]   (--ensayo muestra qué haría, sin cambiar nada)
//
// En el servidor queda .publicado.json con la lista de lo que subió este proceso.
// Solo se borran archivos de esa lista; cualquier otro archivo se deja como está.
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { Readable, Writable } from "node:stream";
import path from "node:path";
import { Client } from "basic-ftp";

const DIST = path.resolve(process.env.CARPETA_DIST ?? "dist");
const { sitio: SITIO, carpetaCorrecta, nuncaBorrar } = JSON.parse(await readFile(new URL("config.json", import.meta.url), "utf8"));
const LISTA = ".publicado.json";
const ENSAYO = process.argv.includes("--ensayo");
const { FTP_SERVIDOR, FTP_USUARIO, FTP_CLAVE, FTP_PUERTO, CLOUDFLARE_ZONA, CLOUDFLARE_TOKEN } = process.env;

const alto = (mensaje) => { console.error(`\nNo se publicó: ${mensaje}`); process.exit(1); };
const rutaValida = (r) => typeof r === "string" && r !== "" && !r.startsWith("/") && !/[\\\r\n]/.test(r) && !r.split("/").some((p) => p === ".." || p === "." || p === "");

async function archivosLocales() {
  const lista = {};
  for (const e of await readdir(DIST, { recursive: true, withFileTypes: true })) {
    if (!e.isFile() || e.name === ".DS_Store") continue;
    const completo = path.join(e.parentPath, e.name);
    const ruta = path.relative(DIST, completo).split(path.sep).join("/");
    lista[ruta] = createHash("sha256").update(await readFile(completo)).digest("hex");
  }
  return lista;
}

// Primero lo que usan las páginas, luego las páginas y al final la configuración.
const orden = (r) => (r === ".htaccess" ? 2 : r.endsWith(".html") ? 1 : 0);

function direcciones(ruta) {
  const url = `${SITIO}/${ruta.split("/").map(encodeURIComponent).join("/")}`;
  return ruta.endsWith("index.html") ? [url, url.slice(0, -"index.html".length)] : [url];
}

async function limpiarCache(rutas) {
  if (!CLOUDFLARE_ZONA || !CLOUDFLARE_TOKEN) return console.log("Caché de Cloudflare: sin configurar, no se limpia.");
  const urls = rutas.filter((r) => !r.startsWith(".")).flatMap(direcciones);
  const api = process.env.CLOUDFLARE_API ?? "https://api.cloudflare.com/client/v4";
  for (let i = 0; i < urls.length; i += 30) {
    const r = await fetch(`${api}/zones/${CLOUDFLARE_ZONA}/purge_cache`, {
      method: "POST",
      headers: { Authorization: `Bearer ${CLOUDFLARE_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ files: urls.slice(i, i + 30) }),
    });
    const datos = await r.json().catch(() => ({}));
    if (!datos.success) throw new Error(`Cloudflare respondió ${r.status} ${JSON.stringify(datos.errors ?? "")}`);
  }
  console.log(`Caché de Cloudflare: ${urls.length} direcciones limpiadas.`);
}

const locales = await archivosLocales().catch(() => ({}));
if (!locales["index.html"]) alto("falta el sitio construido en dist. Ejecuta antes npm run build.");
if (ENSAYO && !FTP_SERVIDOR && !FTP_USUARIO && !FTP_CLAVE) { console.log("Ensayo: aún no hay secretos de FTP, no se probó la conexión."); process.exit(0); }
if (!FTP_SERVIDOR || !FTP_USUARIO || !FTP_CLAVE) alto("faltan los secretos FTP_SERVIDOR, FTP_USUARIO y FTP_CLAVE en GitHub.");

let ftp;
async function conectar() {
  ftp?.close();
  ftp = new Client(60_000);
  // secure: true exige cifrado y un certificado válido; si no los hay, no se envía la clave.
  await ftp.access({ host: FTP_SERVIDOR, port: Number(FTP_PUERTO ?? 21), user: FTP_USUARIO, password: FTP_CLAVE, secure: true });
}
async function conReintento(accion) {
  for (let intento = 1; ; intento++) {
    try { return await accion(); } catch (e) {
      if (intento === 3 || e.code === 530) throw e; // 530: usuario o clave rechazados
      console.log(`Reintento ${intento}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 3000 * intento));
      await conectar();
    }
  }
}
async function leer(ruta) {
  const partes = [];
  await ftp.downloadTo(new Writable({ write(t, _, listo) { partes.push(t); listo(); } }), ruta);
  return Buffer.concat(partes).toString("utf8");
}

try {
  await conReintento(conectar);

  // La cuenta debe abrir directamente la carpeta del sitio y ninguna otra.
  const nombres = (await ftp.list("/")).map((e) => e.name);
  if (ENSAYO) {
    console.log(`La cuenta ve: ${nombres.join(", ")}`);
    const arriba = await ftp.list("/..").then((l) => l.map((e) => e.name), () => []);
    console.log(arriba.some((n) => !nombres.includes(n)) ? `ATENCIÓN, también ve fuera de su carpeta: ${arriba.join(", ")}` : "No puede salir de su carpeta.");
  }
  if (!carpetaCorrecta.archivos.every((n) => nombres.includes(n)) || !(await leer(`/${carpetaCorrecta.archivoConTexto}`)).includes(carpetaCorrecta.texto))
    alto("la cuenta FTP no abre la carpeta de este sitio. Revisa el directorio de la cuenta en cPanel.");

  let anterior = {};
  if (nombres.includes(LISTA)) {
    anterior = JSON.parse(await leer(`/${LISTA}`));
    if (!Object.keys(anterior).every(rutaValida)) alto(`${LISTA} tiene rutas que no son válidas.`);
  }

  const subir = Object.keys(locales).filter((r) => locales[r] !== anterior[r]).sort((a, b) => orden(a) - orden(b) || a.localeCompare(b));
  // Los archivos viejos de _astro se quedan: puede haber páginas abiertas que aún los usan.
  const borrar = Object.keys(anterior).filter((r) => !(r in locales) && !nuncaBorrar.some((c) => r.startsWith(c)));

  console.log(`${subir.length} por subir, ${borrar.length} por borrar, ${Object.keys(locales).length - subir.length} sin cambios.`);
  for (const r of subir) console.log(`  subir   ${r}`);
  for (const r of borrar) console.log(`  borrar  ${r}`);

  if (ENSAYO) console.log("Ensayo: no se cambió nada.");
  else if (subir.length + borrar.length === 0) console.log("El sitio ya estaba al día.");
  else {
    const carpetas = new Set();
    for (const r of subir) {
      await conReintento(async () => {
        const carpeta = path.posix.dirname(`/${r}`);
        if (!carpetas.has(carpeta)) { await ftp.ensureDir(carpeta); await ftp.cd("/"); carpetas.add(carpeta); }
        await ftp.uploadFrom(path.join(DIST, r), `/${r}`);
        const tam = await ftp.size(`/${r}`);
        const esperado = (await readFile(path.join(DIST, r))).length;
        if (tam !== esperado) throw new Error(`${r} llegó incompleto (${tam} de ${esperado} bytes)`);
      });
    }
    for (const r of borrar) await conReintento(() => ftp.remove(`/${r}`, true));
    await conReintento(() => ftp.uploadFrom(Readable.from(JSON.stringify(locales, null, 1)), `/${LISTA}`));
    console.log("Archivos al día en el servidor.");
    await limpiarCache([...subir, ...borrar]);
  }
} catch (e) {
  console.error(`\nLa publicación se detuvo: ${e.message}`);
  process.exitCode = 1;
} finally { ftp?.close(); }
