#!/usr/bin/env bash
# Renders the blog explainer videos into public/videos/.
# usage: scripts/videos/render.sh [transformer-architecture] [transformer-post-summary] [rag-explainer]   (default: all)
#        AUDIO_ONLY=1 scripts/videos/render.sh …   re-score and re-mux, reusing the rendered frames and posters
set -euo pipefail
cd "$(dirname "$0")"
OUT=../../public/videos
mkdir -p build "$OUT"
python3 transformer-diagram.py video build/arch-svg.js

render() { # name page variant poster-time crf music-style aac-bitrate
  local name=$1 page=$2 variant=$3 poster=$4 crf=$5 style=$6 abr=$7
  if [ -z "${AUDIO_ONLY:-}" ] || [ ! -f "build/$name.video.mp4" ]; then
    CRF=$crf node capture.mjs "$page" "$variant" video "build/$name.video.mp4" "build/$name.cues.json"
  fi
  python3 soundtrack.py "build/$name.cues.json" "$style" "build/$name.wav"
  # two-pass loudnorm: measure, then apply linearly so the mix keeps its dynamics
  local m mi mtp mlra mth off
  m=$(ffmpeg -hide_banner -i "build/$name.wav" -af loudnorm=I=-20:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  read -r mi mtp mlra mth off < <(python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["input_i"], d["input_tp"], d["input_lra"], d["input_thresh"], d["target_offset"])' <<<"$m")
  ffmpeg -y -hide_banner -nostats -i "build/$name.video.mp4" -i "build/$name.wav" -map 0:v -map 1:a -c:v copy \
    -af "loudnorm=I=-20:TP=-1.5:LRA=11:measured_I=$mi:measured_TP=$mtp:measured_LRA=$mlra:measured_thresh=$mth:offset=$off:linear=true:print_format=json" \
    -ar 44100 -c:a aac -b:a "$abr" -movflags +faststart -shortest "$OUT/$name.mp4" 2>&1 | grep -o '"normalization_type" : "[a-z]*"' || true
  if [ -z "${AUDIO_ONLY:-}" ]; then
    node capture.mjs "$page" "$variant" stills build "$poster" clean
    ffmpeg -y -v error -i "build/$variant-$poster.png" -q:v 3 "$OUT/$name-poster.jpg"
  fi
  echo "$name: $(du -h "$OUT/$name.mp4" | cut -f1)"
}

targets=("$@")
[ ${#targets[@]} -eq 0 ] && targets=(transformer-architecture transformer-post-summary rag-explainer)
for t in "${targets[@]}"; do
  case $t in
    transformer-architecture) render "$t" transformer.html arch 119 25 transformer-arch 96k ;;
    transformer-post-summary) render "$t" transformer.html post 6 27 transformer-post 80k ;;
    rag-explainer) render "$t" rag.html rag 6.5 26 rag 96k ;;
    *) echo "unknown video: $t" >&2; exit 1 ;;
  esac
done
