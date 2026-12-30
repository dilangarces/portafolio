import { defineConfig } from "astro/config";
import ordenDeCarga from "./orden-de-carga.mjs";

export default defineConfig({
  site: "https://dilangarces.com",
  trailingSlash: "always",
  integrations: [ordenDeCarga()],
  prefetch: { prefetchAll: true },
  devToolbar: { enabled: false },
  // los medios salen siempre como archivos sueltos, con nombre único para poder guardarlos en caché
  vite: { build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 } }
});
