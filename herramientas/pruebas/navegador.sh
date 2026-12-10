#!/usr/bin/env bash
# Olivar: la campaña · Prueba de carga en un navegador real (Chrome sin interfaz).
# Copia el proyecto a una carpeta temporal, cambia el motor 3D por una imitación y comprueba
# que todos los scripts cargan en orden, sin errores, y que la tienda se rellena.
# Uso:  bash herramientas/pruebas/navegador.sh   (desde la carpeta del proyecto)
set -e
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"; TMP="$(mktemp -d)"
cp -r "$RAIZ"/index.html "$RAIZ"/css "$RAIZ"/js "$TMP"/
cp "$RAIZ"/herramientas/pruebas/three-falso.js "$TMP"/three-falso.js
sed -i 's#https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js#three-falso.js#' "$TMP"/index.html
sed -i 's#<script src="js/base.js"></script>#<script>addEventListener("error",e=>console.log("PRUEBA-ERROR",e.message))</script>\n<script src="js/base.js"></script>#' "$TMP"/index.html
echo 'setTimeout(()=>console.log("PRUEBA-OK",document.querySelectorAll(".item").length+" fichas en la tienda","versión de guardado "+S.v),1500);' >> "$TMP"/js/main.js
SALIDA=$(timeout 60 google-chrome --headless=new --no-sandbox --disable-gpu --enable-logging=stderr --v=0 --virtual-time-budget=4000 --dump-dom "file://$TMP/index.html" 2>&1 >/dev/null | grep -o 'PRUEBA[^"]*' || true)
rm -rf "$TMP"; echo "$SALIDA"
if echo "$SALIDA" | grep -q PRUEBA-ERROR || ! echo "$SALIDA" | grep -q PRUEBA-OK; then echo "✗ La carga ha fallado"; exit 1; fi
echo "✓ El juego carga sin errores"
