import sys
from PIL import Image,ImageDraw
# duo.py sortie de a pas cols [w]
o,de,a,p,c=sys.argv[1],0,0,1,int(sys.argv[3]); w=int(sys.argv[4]) if len(sys.argv)>4 else 200; h=w*16//9
L=list(map(int,sys.argv[2].split(','))); R=(len(L)+c-1)//c
I=Image.new('RGB',(c*w,R*(2*h+8)),'#0f0')
for i,n in enumerate(L):
    for j,d in enumerate(['rf','n']):
        im=Image.open(f'{d}/{n:04d}.jpg').resize((w,h)); ImageDraw.Draw(im).text((4,4),str(n),fill='#f0f')
        I.paste(im,(i%c*w,i//c*(2*h+8)+j*h))
I.save(o,quality=88)
