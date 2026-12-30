#!/bin/zsh
# Abre el sitio en Chrome desde este computador. Para terminar, cierra esta ventana.
cd "${0:A:h}/dist" || exit 1
(sleep 1; open -a "Google Chrome" "http://localhost:8960/" || open "http://localhost:8960/") &
exec python3 -m http.server 8960 --bind 127.0.0.1
