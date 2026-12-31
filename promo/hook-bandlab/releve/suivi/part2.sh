#!/bin/bash
cd /tmp/rendu5/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules
echo "$(seq 0 81) $(seq 538 585)" | tr ' ' '\n' | awk '{L[(NR-1)%4]=L[(NR-1)%4] (L[(NR-1)%4]?",":"") $1} END {for(i=0;i<4;i++) print L[i]}' | xargs -P4 -I{} sh -c 'node rendu.mjs /tmp/im5 --nu --liste {} >> /tmp/im5b.log 2>&1'
echo P2FINI >> /tmp/im5b.log
