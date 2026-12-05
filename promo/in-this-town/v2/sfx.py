import json,subprocess
T=json.load(open('timing.json')); M=json.load(open('marks.json')); W=T['words']; SP=T['spans']
def wt(w,after=0): return [t for c,t,x in W if x.strip('.,?!…')==w and t>=after][0]
S='assets/sfx/'
ev=[('impact-bass-1',M['TH'],.4),('glitch-1',M['TH'],.3),('whoosh-cinematic',0.0,.45),('whoosh-short',M['TH'],.5),('cash',wt('MIX')-0.05,.5),('cash',wt('MASTER')-0.05,.5),('cash',wt('COVER')-0.05,.5),('click',wt('CAPS'),.4),('whoosh-short',wt('SWIPE'),.45),
    ('whoosh-short',SP['M4'][0]+.1,.35),('impact-bass-2',M['TC'],.25),('whoosh-short',M['CE']-.25,.4),('pop',wt('LYRICS'),.4),('pop',wt('FILTERS'),.4),('pop',wt('PACE'),.4),('click',wt('DONE'),.4),
    ('whoosh-short',wt('GET'),.35),('sparkle',SP['MS'][0],.4),('pop',wt('APP'),.4)]
c=['ffmpeg','-v','error','-y','-i','/home/claude/town/mix2_raw.wav']; f=[]
for i,(n,t,g) in enumerate(ev):
    c+=['-i',S+n+'.mp3']; f.append('[%d:a]volume=%.2f,adelay=%d|%d[s%d]'%(i+1,g,int(t*1000),int(t*1000),i))
f.append('[0:a]'+''.join('[s%d]'%i for i in range(len(ev)))+'amix=inputs=%d:normalize=0:duration=first,volume=0.8,alimiter=limit=0.9:level=false:attack=2:release=40[o]'%(len(ev)+1))
c+=['-filter_complex',';'.join(f),'-map','[o]','/home/claude/town/mix2.wav']; subprocess.run(c,check=True)
