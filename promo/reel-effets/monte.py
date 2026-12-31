# assemble le reel : case du haut (prise brute), bande du milieu, case du bas (AFTER). python3 monte.py
import subprocess,glob
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
R='/home/user/stalak/';F=R+'public/fonts/lilitaone.ttf';W,H=1080,1920;NA=138;B=60/157;FPS=30
A=sorted(glob.glob('/tmp/w/f/a*.jpg'));NB=len(A);BF=sorted(glob.glob('/tmp/w/b/b*.jpg'));assert len(BF)>=NA and NB==275,(len(BF),NB)
INK=(10,13,20);ICE=(214,236,255);JAUNE=(255,212,59);BLEU=(31,111,214)
font=lambda s:ImageFont.truetype(F,s)
def carte(txt,fond,coul):
    f=font(68);w=int(f.getlength(txt))+56;im=Image.new('RGBA',(w+10,100),(0,0,0,0));d=ImageDraw.Draw(im)
    d.rounded_rectangle((8,8,w+8,96),18,fill=INK);d.rounded_rectangle((0,0,w,88),18,fill=fond,outline=INK,width=6);d.text((w/2,45),txt,font=f,fill=coul,anchor='mm');return im
BEF,AFT=carte('BEFORE','white',INK),carte('AFTER',JAUNE,INK)
def bande(parts,l2=None,ech=1.):          # parts : [(mot, couleur)] ; bande de 150 px
    im=Image.new('RGB',(W,150),INK);d=ImageDraw.Draw(im);s=84 if not l2 else 74
    while sum(font(s).getlength(m+' ') for m,_ in parts)>800:s-=2
    s=int(s*ech);f=font(s);x=(W-f.getlength(' '.join(m for m,_ in parts)))/2;y=76 if not l2 else 50
    for m,c in parts:d.text((x,y),m,font=f,fill=c,anchor='lm');x+=f.getlength(m+' ')
    if l2:d.text((W/2,112),l2,font=font(44),fill=ICE,anchor='mm')
    return im
w='white';J=JAUNE
def texte(i):
    if i<NA:
        n=2+(i>=9)+(i>=14)       # mot par mot
        m=[('1',J),('TAKE.',w),('0',J),('EFFECTS.',w)][:n];return bande_fixe(m)
    b=(i-NA+.5)/FPS/B;t=[(0,[('NOW:',w),('28 EFFECTS',J)]),(2,[('NIGHT',J)]),(4,[('SLOW MOTION',J)]),(8,[('CUT ON THE BEAT',w)]),(10,[('DEPTH MAP',J)]),(12,[('AUTO LIP-SYNC',w)]),(14,[('CLONES',J)]),(16,[('COMMENT',w),('“SNIPPET”',J)])]
    d,p=[x for x in t if x[0]<=b][-1];k=(b-d)*B*FPS;e=1.12-.12*min(1,k/4)
    return bande(p,"and I'll send you the Stalak link" if d==16 else None,e)
def bande_fixe(m):                       # les mots gardent leur place pendant qu'ils arrivent
    plein=[('1',J),('TAKE.',w),('0',J),('EFFECTS.',w)];return bande([(a,c if k<len(m) else INK) for k,(a,c) in enumerate(plein)])
fig=Image.open(BF[108]);fige=ImageEnhance.Brightness(ImageEnhance.Color(fig).enhance(.15)).enhance(.42)
cache=ImageEnhance.Brightness(Image.open(A[262]).filter(ImageFilter.GaussianBlur(38))).enhance(.5)
def image(i):
    im=Image.new('RGB',(W,H),INK);av=i<NA
    im.paste((Image.open(BF[i]) if av else fige).crop((0,0,W,885)),(0,0));im.paste((cache if av else Image.open(A[i-NA])).crop((0,0,W,885)),(0,1035));im.paste(texte(i),(0,885))
    c=BEF if av else Image.blend(BEF,Image.new('RGBA',BEF.size,(0,0,0,0)),.45);im.paste(c,(150,772),c);b=(i-NA+.5)/FPS/B
    if not 10<=b<12:im.paste(AFT,(150,1052),AFT)   # sa règle : rien d'écrit sur la depth map
    return im
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','/tmp/w/son.wav','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','slow','-crf','14','-maxrate','28M','-bufsize','40M','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','256k','-ar','48000','-shortest','-movflags','+faststart','/tmp/w/reel.mp4'],stdin=subprocess.PIPE)
    with ThreadPoolExecutor(4) as ex:
        for im in ex.map(lambda i:image(i).tobytes(),range(NA+NB)):p.stdin.write(im)
    p.stdin.close();print(p.wait(),NA+NB)
