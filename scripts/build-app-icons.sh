#!/usr/bin/env bash
# Rigenera le icone e lo splash dell'app (issue #8) dai sorgenti SVG in assets/app-icon/.
#
#   bash scripts/build-app-icons.sh
#
# Richiede rsvg-convert (librsvg: `apt-get install librsvg2-bin` o `brew install librsvg`),
# ImageMagick e le dipendenze npm installate (per il font della splash).
# Il renderer SVG interno di ImageMagick non gestisce correttamente le trasformazioni.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/assets/app-icon"
OUT="$ROOT/assets"
# Deve restare allineato a COLORS.accent (src/theme) e ai colori in app.json.
BRAND_BLUE="#1F5BE6"

command -v rsvg-convert >/dev/null || {
  echo "rsvg-convert non trovato: installa librsvg (vedi intestazione dello script)." >&2
  exit 1
}

# ImageMagick serve per togliere il canale alfa dall'icona iOS: v7 (magick) o v6 (convert).
if command -v magick >/dev/null; then
  MAGICK=(magick)
elif command -v convert >/dev/null; then
  MAGICK=(convert)
else
  echo "ImageMagick non trovato: installa imagemagick (apt o brew)." >&2
  exit 1
fi

# Il testo della splash usa il font dell'app da node_modules (npm install), via fontconfig.
FONT="$ROOT/node_modules/@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf"
[ -f "$FONT" ] || { echo "Font non trovato: esegui npm install ($FONT)." >&2; exit 1; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Sfondo pieno + marchio ingrandito: iOS vuole un'icona quadrata senza trasparenza.
# Il contenuto del sorgente si incorpora inline: rsvg non carica SVG esterni da <image>.
inner() { awk '/<\/svg>/ { exit } body { print } /<svg[^>]*>/ { body = 1 }' "$1"; }
wrap() { # $1 = sorgente, $2 = scala, $3 = sfondo (none per trasparente), $4 = raggio angoli
  local scale="$2" offset bg=""
  # Il tag <svg ...> dei sorgenti deve stare su una riga sola, altrimenti inner() è vuoto.
  [ -n "$(inner "$1")" ] || { echo "Sorgente non valido (tag <svg> su più righe?): $1" >&2; exit 1; }
  offset=$(awk -v s="$scale" 'BEGIN { printf "%.2f", 512 - 512 * s }')
  [ "$3" != "none" ] && bg="<rect width=\"1024\" height=\"1024\" rx=\"${4:-0}\" fill=\"$3\"/>"
  printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">%s<g transform="translate(%s %s) scale(%s)">' \
    "$bg" "$offset" "$offset" "$scale"
  inner "$1"
  printf '</g></svg>'
}

wrap "$SRC/mark.svg" 1.25 "$BRAND_BLUE" >"$TMP/icon.svg"
rsvg-convert -w 1024 -h 1024 "$TMP/icon.svg" -o "$TMP/icon-alpha.png"
# Rimuove il canale alfa (App Store Connect rifiuta icone con trasparenza).
"${MAGICK[@]}" "$TMP/icon-alpha.png" -background "$BRAND_BLUE" -alpha remove -alpha off "$OUT/icon.png"

# Android adaptive icon: il marchio sta nel cerchio sicuro (66% centrale), sfondo pieno.
rsvg-convert -w 1024 -h 1024 "$SRC/mark.svg" -o "$OUT/android-icon-foreground.png"
rsvg-convert -w 1024 -h 1024 "$SRC/mark-mono.svg" -o "$OUT/android-icon-monochrome.png"
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="%s"/></svg>' \
  "$BRAND_BLUE" >"$TMP/bg.svg"
rsvg-convert -w 1024 -h 1024 "$TMP/bg.svg" -o "$OUT/android-icon-background.png"

# Splash: marchio e nome su trasparente, lo sfondo blu lo imposta expo-splash-screen in app.json.
# Fontconfig isolato che vede solo il font dell'app: il risultato non dipende dai font di sistema.
mkdir -p "$TMP/fonts" "$TMP/fc-cache"
cp "$FONT" "$TMP/fonts/"
printf '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>%s</dir><cachedir>%s</cachedir></fontconfig>' \
  "$TMP/fonts" "$TMP/fc-cache" >"$TMP/fonts.conf"
FONTCONFIG_FILE="$TMP/fonts.conf" rsvg-convert -w 1024 -h 1024 "$SRC/splash.svg" -o "$OUT/splash-icon.png"

# Favicon web: icona con angoli arrotondati.
wrap "$SRC/mark.svg" 1.25 "$BRAND_BLUE" 224 >"$TMP/favicon.svg"
rsvg-convert -w 48 -h 48 "$TMP/favicon.svg" -o "$OUT/favicon.png"

echo "Icone rigenerate in assets/."
