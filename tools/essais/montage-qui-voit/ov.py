import json,sys,os
sys.path.insert(0,'/tmp/w/mp');os.chdir('/tmp/w/mp');import lab;os.chdir('/tmp/w')
from PIL import Image,ImageDraw,ImageFont
import glob
fp=[f for f in glob.glob('/home/user/stalak/**/*ilita*',recursive=True) if f.endswith(('.ttf','.woff2','.otf'))];print(fp[:4])
try: F=lambda s:ImageFont.truetype(fp[0],s); F(20)
except Exception as e: print(e); F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
C=json.load(open('cuts.json'));W,H=1280,1260;im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
bg=Image.new('RGB',(W,H),'#8fd0f5');bg.save('bg.png')
for x,k,t in((42,'avant','AVANT (appli)'),(662,'apres','APRÈS (essai)')):
  d.text((x+288,52),t,font=F(48),fill='white',stroke_width=5,stroke_fill='#0a0d14',anchor='mm')
  y=1136; dur=12.227
  for i in range(int(576*2)):
    pass
  for a,b,n in C[k]:
    B=set(lab.bad.get(str(n),[]))
    X=lambda t:x+576*t/dur
    d.rectangle([X(a),y,X(b),y+34],fill='white')
    for i in range(62):
      s,e=max(a,i/5),min(b,(i+1)/5)
      if e>s and i in B: d.rectangle([X(s),y,X(e),y+34],fill='#e5383b')
    d.line([X(a),y,X(a),y+34],fill='#0a0d14',width=4)
  d.rectangle([x,y,x+576,y+34],outline='#0a0d14',width=4)
d.text((640,1215),'Rouge : ta bouche est cachée',font=F(30),fill='white',stroke_width=4,stroke_fill='#0a0d14',anchor='mm')
im.save('ov.png')
R='/home/user/stalak/public/demo/example/'
def chain(cu,out):
  s=''
  for i,(a,b,k) in enumerate(cu):
    fa,fb=round(a*30),round(b*30) if i<len(cu)-1 else 367
    s+=f'[{k}:v]trim=start_frame={fa}:end_frame={fb},setpts=PTS-STARTPTS[{out}{i}];'
  return s+''.join(f'[{out}{i}]' for i in range(len(cu)))+f'concat=n={len(cu)}:v=1[{out}];'
f=chain(C['avant'],'a')+chain(C['apres'],'b')+"[4:v][a]overlay=42:96[x];[x][b]overlay=662:96[y];[y][5:v]overlay=0:0[z];color=#ffd23f:s=6x46:r=30[p];[p]split[p1][p2];[z][p1]overlay=x='39+576*t/12.227':y=1130:shortest=0[z1];[z1][p2]overlay=x='659+576*t/12.227':y=1130[v]"
open('fc.txt','w').write(f)
