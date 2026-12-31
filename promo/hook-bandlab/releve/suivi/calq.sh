#!/bin/bash
# /tmp/calq.sh liste : les textes seuls en 1080
cd /home/user/stalak/promo/hook-bandlab; rm -rf /tmp/calq; NODE_PATH=/opt/node-tools/node_modules timeout 100 node rendu.mjs /tmp/calq --calque --liste $1
