# partie.sh : rend en 1080 toutes les images sauf F, I et K (inchangées) dans /tmp/im4, en 4 morceaux
cd /home/user/stalak/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules
python3 -c "
L=[n for n in range(651) if not (345<=n<=398 or 497<=n<=537 or n>=587)]
[open(f'/tmp/liste{p}','w').write(','.join(map(str,L[p::4]))) for p in range(4)]"
for p in 0 1 2 3; do node rendu.mjs /tmp/im4 --liste $(cat /tmp/liste$p) > /tmp/partie$p.log 2>&1 & done; wait; echo fini > /tmp/partie.fini
