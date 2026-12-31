# r.sh liste : rend en 4 morceaux dans /tmp/n (540 px)
cd /home/user/stalak/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules
for p in 0 1 2 3; do L=$(echo $1 | tr , '\n' | awk "NR%4==$p" | paste -sd,); [ -n "$L" ] && node rendu.mjs ${3:-/tmp/n} --w ${2:-540} --liste $L 2>&1 | grep -v -E "SVGLoader|images" & done; wait
