cd /home/user/stalak/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules; N=$1
for p in $(seq 0 $((N-1))); do node rendu.mjs /tmp/im3 --liste $(seq 0 650 | awk "NR%$N==$p" | paste -sd,) > /tmp/im3-$p.log 2>&1 & done; wait; echo fini
