#!/bin/bash
# Une image ne doit dépendre que de son temps : on en refait une sur 8, dans l'ordre inverse et en petit, puis on compare aux images finales.
# verifs/envers.sh <film> <dossier des images> <nombre d'images>
# Une différence veut dire qu'un objet partagé entre deux scènes garde la pose, la coiffure ou la visibilité de la scène d'avant.
set -e
FILM=$1; IMAGES=$2; TOTAL=$3
ICI="$(cd "$(dirname "$0")" && pwd)"
IMAGES="$(cd "$IMAGES" && pwd)"
ENVERS=$(mktemp -d)
trap 'rm -rf "$ENVERS"' EXIT
cd "$ICI/../../.."
for k in 0 1 2 3; do
  L=$(python3 -c "l = list(range(0, $TOTAL, 8))[::-1]; n = -(-len(l) // 4); print(','.join(map(str, l[$k * n:($k + 1) * n])))")
  node promo/questions-rap/rendu-film.mjs "$ENVERS" --film "$FILM" --liste "$L" --w 270 > "$ENVERS/$k.log" 2>&1 &
done
wait
python3 "$ICI/compare.py" "$ENVERS" "$IMAGES"
