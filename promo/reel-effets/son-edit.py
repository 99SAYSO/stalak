# son du reel « edit battle » : bruits du DM, le son du snippet, puis la voix SNIPPET
import subprocess,numpy as np,glob
SR=48000;rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy();n=lambda t:round(t*SR)
D=84/30;F=D+262/30;V=F+66/30;L=V+87/30;S=rd('/mnt/project-files/exemples-stalak/prises-voiture/prise-2.mov')
o=np.zeros((n(L),2),np.float32);s=S[n(1.25):n(1.25)+n(L)-n(D)].copy();s[:n(.003)]*=np.linspace(0,1,n(.003))[:,None]
t=np.arange(len(s))/SR+D;s*=(10**(np.interp(t,[F-.02,F+.12,V-.05,V+.05,V+2.35,V+2.6],[0,-9,-9,-14,-14,-7])/20))[:,None];o[n(D):n(D)+len(s)]+=s[:len(o)-n(D)]
def pose(num,pic,t,g,d=None):
    a=rd(glob.glob(f'/mnt/project-files/banque-sons/wav/{num:02d}-*.wav')[0])*10**(g/20);a=a[:n(d)] if d else a
    if d:a[-n(.03):]*=np.linspace(1,0,n(.03))[:,None]
    i=n(t-pic);k=max(0,-i);a=a[k:];i=max(0,i);a=a[:len(o)-i];o[i:i+len(a)]+=a
riser=np.abs(rd(glob.glob('/mnt/project-files/banque-sons/wav/01-*.wav')[0])).max(1).argmax()/SR
pose(36,.07,.07,-5);pose(27,0,1.27,-8,.52);pose(24,.06,1.98,-3);pose(1,riser,D-.03,-11);pose(36,.07,F+.04,-7);pose(24,.06,F+.98,-6);pose(23,.05,F+1.33,-6);pose(22,.05,V+.03,-9)
v=rd('/mnt/project-files/videos-explicatives/voix/fin-snippet/comment-snippet.mp3');rms=lambda x:20*np.log10(np.sqrt((x**2).mean()));m=rms(S[n(1.25):n(9.9)]);v*=10**((m+1-rms(v))/20);i=n(V+.02);o[i:i+len(v)]+=v[:len(o)-i]
o[-n(.12):]*=np.linspace(1,0,n(.12))[:,None];open('/tmp/w/brut.f32','wb').write(o.tobytes())
r=subprocess.run('ffmpeg -hide_banner -f f32le -ac 2 -ar 48000 -i /tmp/w/brut.f32 -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;g=-14-float(r.split('Integrated loudness')[1].split('I:')[1].split('LUFS')[0]);print('gain',g,'duree',L)
subprocess.run(f'ffmpeg -v error -y -f f32le -ac 2 -ar 48000 -i /tmp/w/brut.f32 -af volume={g}dB,aresample=192000,alimiter=limit=0.76:level=false:attack=2:release=60,aresample=48000 -c:a pcm_s16le /tmp/w/son2.wav',shell=True)
