#!/usr/bin/env bash
# Renders the blog explainer videos into public/videos/, each once per theme: <name>.mp4 and <name>-dark.mp4.
# usage: scripts/videos/render.sh [transformer-architecture] [transformer-post-summary] [rag-explainer]   (default: all)
#        MUSIC_ONLY=1 scripts/videos/render.sh …   re-score, reusing the frames already rendered
set -euo pipefail
cd "$(dirname "$0")"
OUT=../../public/videos
mkdir -p build "$OUT"
./music.sh
python3 transformer-diagram.py video build/arch-svg.js

render() { # name page variant crf recording from to
  local name=$1 raw="build/$1.wav" theme gain light dark
  if [ -z "${MUSIC_ONLY:-}" ]; then
    CRF=$4 THEME=light node capture.mjs "$2" "$3" video "build/$name.video.mp4" "build/$name.timing.json" & light=$!
    CRF=$4 THEME=dark node capture.mjs "$2" "$3" video "build/$name-dark.video.mp4" "build/$name-dark.timing.json" & dark=$!
    wait $light && wait $dark
  fi
  uv run -q --no-project music.py "build/music/$5" "$6" "$7" "build/$name.timing.json" "$raw"
  # quiet enough to read by: one gain to -20 LUFS, so the playing keeps its own dynamics
  gain=$(ffmpeg -hide_banner -nostats -i "$raw" -af ebur128=framelog=quiet -f null - 2>&1 | awk '/I:/ {print -20 - $2}')
  for theme in "" -dark; do
    ffmpeg -y -v error -i "build/$name$theme.video.mp4" -i "$raw" -map 0:v -map 1:a -c:v copy -af "volume=${gain}dB" -c:a aac -b:a 160k \
      -movflags +faststart "$OUT/$name$theme.mp4"
    echo "$name$theme: $(du -h "$OUT/$name$theme.mp4" | cut -f1)"
  done
  ffmpeg -y -v error -i "build/$name.video.mp4" -frames:v 1 -vf scale=1280:-2 -q:v 3 "$OUT/$name.jpg" # the opening card, for search results
}

[ $# -eq 0 ] && set -- transformer-architecture transformer-post-summary rag-explainer
jobs=()
for t in "$@"; do
  case $t in
    transformer-architecture) render "$t" transformer.html arch 25 goldberg-2.mp3 0 123.7 & ;;
    transformer-post-summary) render "$t" transformer.html post 26 goldberg-aria.mp3 1.6 221.1 & ;; # the aria, its first half repeated
    rag-explainer) render "$t" rag.html rag 25 prelude-c-major.flac 1.3 162.9 & ;;
    *) echo "unknown video: $t" >&2; exit 1 ;;
  esac
  jobs+=($!)
done
for job in "${jobs[@]}"; do wait "$job"; done
