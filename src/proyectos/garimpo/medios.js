// Dirección de cada archivo de la carpeta medios, por su nombre sin extensión
const v = import.meta.glob("./medios/*.{webp,jpg,avif}", { eager: true, query: "?url", import: "default" });
export const M = Object.fromEntries(Object.entries(v).map(([k, u]) => [k.slice(9, k.lastIndexOf(".")), u]));
