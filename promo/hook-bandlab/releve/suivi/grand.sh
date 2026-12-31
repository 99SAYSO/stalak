#!/bin/bash
# grand.sh debut fin : grand rendu par paquets, 4 à la fois
cd /tmp/rendu5/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules
for d in $(seq $1 45 $2); do f=$((d+44)); [ $f -gt $2 ] && f=$2; echo "$(seq -s, $d $f)"; done | xargs -P4 -I{} sh -c 'node rendu.mjs /tmp/im5 --nu --liste {} >> /tmp/im5.log 2>&1'
echo FINI >> /tmp/im5.log
