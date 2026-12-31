#!/bin/bash
cd /tmp/rendu5/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules; mkdir -p /tmp/calq5
for d in 586 603 620 637; do f=$((d+16)); [ $f -gt 650 ] && f=650; echo "$(seq -s, $d $f)"; done | xargs -P4 -I{} sh -c 'node rendu.mjs /tmp/im5 --nu --liste {} >> /tmp/im5.log 2>&1'
echo KFINI >> /tmp/im5.log
for d in 0 163 326 489; do f=$((d+162)); [ $f -gt 650 ] && f=650; echo "$(seq -s, $d $f)"; done | xargs -P4 -I{} sh -c 'node rendu.mjs /tmp/calq5 --calque --liste {} >> /tmp/im5.log 2>&1'
echo CFINI >> /tmp/im5.log
