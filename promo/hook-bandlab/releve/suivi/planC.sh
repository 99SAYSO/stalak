cd /home/user/stalak/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules
for p in 0 1 2 3; do node rendu.mjs /tmp/im4 --liste $(seq 163 234 | awk "NR%4==$p" | paste -sd,) > /tmp/planC$p.log 2>&1 & done; wait; echo fini > /tmp/planC.fini
