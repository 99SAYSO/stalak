cd /home/user/stalak/promo/hook-bandlab; export NODE_PATH=/opt/node-tools/node_modules
python3 -c "
L=list(range(0,61))+list(range(546,587))
[open(f'/tmp/laj{p}','w').write(','.join(map(str,L[p::4]))) for p in range(4)]"
for p in 0 1 2 3; do node rendu.mjs /tmp/im4 --liste $(cat /tmp/laj$p) > /tmp/planAJ$p.log 2>&1 & done; wait; echo fini > /tmp/planAJ.fini
