#!/bin/bash
# Quelques images fixes, réunies sur une planche : verifs/vue.sh <film> <temps,temps,…> <planche.jpg> [largeur d'une image]
# Exemple : verifs/vue.sh h 3.1,3.3,19.8 /tmp/vue.jpg 400
set -e
FILM=$1; PLANCHE=$(realpath -m "$3"); LARGEUR=${4:-400}
IFS=, read -ra TEMPS <<< "$2"
ICI="$(cd "$(dirname "$0")" && pwd)"
IMAGES=$(mktemp -d)
trap 'rm -rf "$IMAGES"' EXIT
cd "$ICI/../../.."
for k in 0 1 2; do
  L=""
  for (( i = k; i < ${#TEMPS[@]}; i += 3 )); do L="$L,${TEMPS[$i]}"; done
  [ -n "$L" ] && node promo/questions-rap/rendu-film.mjs "$IMAGES" --film "$FILM" --t "${L:1}" --w 540 2>&1 | grep -v 's par image' | cut -c1-400 &
done
wait
python3 "$ICI/mosaique.py" "$PLANCHE" "$LARGEUR" $(ls "$IMAGES"/*.jpg | sort)
