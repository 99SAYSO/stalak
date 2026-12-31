# son : le même passage deux fois (6,115 s), coupé juste avant le drop, bruitages de la banque
import subprocess,numpy as np,glob
SR=48000;rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
S=rd('/home/user/stalak/site_src/demo/example/song.mp3');B=60/157;n=lambda t:round(t*SR);T0=16*B;TOUR=32*B;D=4.6;L=D+275/30
o=np.zeros((n(L),2),np.float32);s=S[n(T0):n(T0)+n(D)].copy();fin=n(D-B*.9);f=n(.03);s[fin-f:fin]*=np.linspace(1,0,f)[:,None];s[fin:]=0;o[:len(s)]=s
q=np.concatenate([S[n(T0):n(TOUR)],S[:n(8*B)+100]]);x=n(.004);j=n(TOUR)-n(T0);q[j-x:j]*=np.linspace(1,0,x)[:,None];q[j:j+x]*=np.linspace(0,1,x)[:,None];q=q[:len(o)-n(D)];o[n(D):n(D)+len(q)]=q
def pose(num,pic,t,g):
    a=rd(glob.glob(f'/mnt/project-files/banque-sons/wav/{num:02d}-*.wav')[0])*10**(g/20);i=n(t-pic);k=max(0,-i);a=a[k:];i=max(0,i);a=a[:len(o)-i];o[i:i+len(a)]+=a
pose(4,1.48,D-.05,-9);pose(7,.1,D,-6);pose(15,.31,D+8*B,-13)
import wave
o[-n(.02):]*=np.linspace(1,0,n(.02))[:,None];np.save('/tmp/w/o.npy',o)
open('/tmp/w/brut.f32','wb').write(o.tobytes())
subprocess.run('ffmpeg -v error -y -f f32le -ac 2 -ar 48000 -i /tmp/w/brut.f32 -af ebur128=framelog=quiet -f null - 2>&1',shell=True)
r=subprocess.run('ffmpeg -hide_banner -f f32le -ac 2 -ar 48000 -i /tmp/w/brut.f32 -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;I=float(r.split('Integrated loudness')[1].split('I:')[1].split('LUFS')[0]);g=-14-I;print('gain',g)
subprocess.run(f'ffmpeg -v error -y -f f32le -ac 2 -ar 48000 -i /tmp/w/brut.f32 -af volume={g}dB,aresample=192000,alimiter=limit=0.76:level=false:attack=2:release=60,aresample=48000 -c:a pcm_s16le /tmp/w/son.wav',shell=True)
