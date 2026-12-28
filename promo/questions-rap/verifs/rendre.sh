#!/bin/bash
# Tout le film en 4 processus : verifs/rendre.sh <film> <dossier des images> <nombre d'images>
# Environ 25 min pour 45 s de vidéo. Les messages de chaque processus sont dans <dossier>/rendu-0.log à rendu-3.log.
set -e
FILM=$1; SORTIE=$(realpath -m "$2"); TOTAL=$3
cd "$(dirname "$0")/../../.."
mkdir -p "$SORTIE"
PART=$(( (TOTAL + 3) / 4 ))
for k in 0 1 2 3; do
  DE=$(( k * PART )); A=$(( DE + PART )); [ $A -gt $TOTAL ] && A=$TOTAL
  node promo/questions-rap/rendu-film.mjs "$SORTIE" --film "$FILM" --de $DE --a $A > "$SORTIE/rendu-$k.log" 2>&1 &
done
wait
echo "$(ls "$SORTIE" | grep -c '\.jpg$') images sur $TOTAL"
