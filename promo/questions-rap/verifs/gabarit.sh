# Images fixes de film-ferme avec le gabarit des zones posé dessus : bash verifs/gabarit.sh 1.2,3.4 /tmp/x.jpg
# planche avec le gabarit : vg.sh temps sortie
cd /home/user/stalak; D=$(mktemp -d); IFS=, read -ra T <<< "$1"
for k in 0 1 2 3; do L=""; for ((i=k;i<${#T[@]};i+=4)); do L="$L,${T[$i]}"; done; [ -n "$L" ] && node promo/questions-rap/rendu-film.mjs $D --film ferme --t "${L:1}" --w 540 2>&1 | grep -v "par image" | cut -c1-500 & done; wait
python3 - $D $2 <<'P'
import sys,glob
from PIL import Image,ImageDraw
f=sorted(glob.glob(sys.argv[1]+'/*.jpg')); g=Image.open('/mnt/project-files/gabarit-reels/gabarit-transparent.png').convert('RGBA').resize((330,587))
a=g.getchannel('A').point(lambda v:int(v*.55)); g.putalpha(a)
n=6; p=Image.new('RGB',(n*334,((len(f)-1)//n+1)*591))
for i,q in enumerate(f):
    m=Image.open(q).convert('RGBA').resize((330,587)); m.alpha_composite(g); p.paste(m.convert('RGB'),(i%n*334,i//n*591))
p.save(sys.argv[2],quality=88); print(len(f))
P
rm -r "$D"
