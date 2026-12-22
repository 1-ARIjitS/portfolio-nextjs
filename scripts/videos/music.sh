#!/usr/bin/env bash
# Fetches the videos' music into build/music/. All three are Kimiko Ishizaka's studio recordings of Bach, which she
# released under CC0 1.0 (free for any use, no credit required; the closing card credits her anyway).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build/music
COMMONS="https://upload.wikimedia.org/wikipedia/commons"

fetch() { # name url
  [ -s "build/music/$1" ] && return
  echo "fetching $1" >&2
  curl -fL --retry 6 --retry-delay 3 --retry-all-errors -C - -sS -A "portfolio-video-build/1.0" -o "build/music/$1.part" "$2"
  mv "build/music/$1.part" "build/music/$1"
}
fetch prelude-c-major.flac "$COMMONS/6/6b/Kimiko_Ishizaka_-_Bach-_Well-Tempered_Clavier%2C_Book_1_-_01_Prelude_No._1_in_C_major%2C_BWV_846.flac"
fetch goldberg-aria.mp3 "$COMMONS/5/59/Kimiko_Ishizaka_-_J.S._Bach-_-Open-_Goldberg_Variations%2C_BWV_988_%28Piano%29_-_01_Aria.mp3"
fetch goldberg-2.mp3 "$COMMONS/a/a9/Kimiko_Ishizaka_-_J.S._Bach-_-Open-_Goldberg_Variations%2C_BWV_988_%28Piano%29_-_03_Variatio_2_a_1_Clav.mp3"
