#!/bin/bash
# Assemble les images et le son d'une vidéo : bash promo/questions-rap/export.sh <dossier des images> <son-final.wav> <sortie.mp4>
# Deux fichiers : la version à poster (1080 × 1920, environ 11 Mbit/s, son à 256k : à 192k, les pointes dépassent) et, à côté, « <sortie>-legere.mp4 » pour la regarder vite.
set -euo pipefail
images=$1 son=$2 sortie=$3
bt709=(-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709)
ffmpeg -v error -y -framerate 30 -i "$images/%04d.jpg" -i "$son" -map 0:v -map 1:a \
  -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -preset medium -profile:v high -level 4.2 -b:v 11M -maxrate 14M -bufsize 24M -g 60 -x264-params aq-mode=3 \
  "${bt709[@]}" -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$sortie"
ffmpeg -v error -y -i "$sortie" -vf "scale=720:1280:flags=lanczos,format=yuv420p" -c:v libx264 -preset veryfast -profile:v high -crf 24 \
  "${bt709[@]}" -c:a copy -movflags +faststart "${sortie%.mp4}-legere.mp4"
