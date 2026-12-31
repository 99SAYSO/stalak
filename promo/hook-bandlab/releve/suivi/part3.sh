#!/bin/bash
# part3.sh debut fin [autres] : refait ces images dans /tmp/im5 (sans titres), 4 à la fois
cd /tmp/rendu6/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules
echo "$(seq $1 $2) $3" | tr ' ' '\n' | grep . | awk '{L[(NR-1)%4]=L[(NR-1)%4] (L[(NR-1)%4]?",":"") $1} END {for(i=0;i<4;i++) if(L[i]) print L[i]}' | xargs -P4 -I{} sh -c 'node rendu.mjs /tmp/im5 --nu --liste {} >> /tmp/im5c.log 2>&1'
echo "FINI $1 $2" >> /tmp/im5c.log
