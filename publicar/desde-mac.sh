#!/bin/sh
# Respaldo por si GitHub Actions no arranca: publica main desde este Mac.
# Uso: npm run publicar            sube los cambios
#      npm run publicar -- --ensayo  prueba la conexión sin cambiar nada
# La clave se lee del llavero de macOS (elemento "portafolio-ftp").
set -e
cd "$(dirname "$0")/.."

if [ "$1" != "--ensayo" ]; then
  [ "$(git branch --show-current)" = main ] || { echo "Solo se publica desde main."; exit 1; }
  [ -z "$(git status --porcelain)" ] || { echo "Hay cambios sin guardar en git."; exit 1; }
  git fetch -q origin main
  [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "main no coincide con GitHub."; exit 1; }
fi

FTP_USUARIO=$(security find-generic-password -s portafolio-ftp 2>/dev/null | sed -n 's/^ *"acct"<blob>="\(.*\)"$/\1/p')
# cPanel distingue mayúsculas; git config portafolio.ftpusuario corrige el usuario del llavero.
[ -z "$FTP_USUARIO" ] || FTP_USUARIO=$(git config --get portafolio.ftpusuario || echo "$FTP_USUARIO")
[ -n "$FTP_USUARIO" ] || { echo 'Falta la clave en el llavero (elemento "portafolio-ftp").'; exit 1; }
npm run build
FTP_CLAVE=$(security find-generic-password -s portafolio-ftp -w)
FTP_SERVIDOR=server37.shared.spaceship.host
export FTP_USUARIO FTP_CLAVE FTP_SERVIDOR
node publicar/subir.mjs "$@"
