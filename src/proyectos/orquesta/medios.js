const v = import.meta.glob("./medios/*.{webp,mp4}", { eager: true, query: "?url", import: "default" });
export const M = Object.fromEntries(Object.entries(v).map(([k, u]) => [k.slice(9), u]));
