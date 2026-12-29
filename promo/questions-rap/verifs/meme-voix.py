'''La voix reste-t-elle la même ? V=<voix.mp3> python meme-voix.py [autres.mp3] : ressemblance de chaque passage avec le reste (sherpa-onnx, modèle wespeaker_en_voxceleb_resnet34_LM.onnx dans /tmp/ve/spk.onnx). La coupe de la fin est à 56,2 s pour blow-up.'''
import sherpa_onnx as s,numpy as np,subprocess,sys
sr=16000
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
E=s.SpeakerEmbeddingExtractor(s.SpeakerEmbeddingExtractorConfig(model='/tmp/ve/spk.onnx',num_threads=4))
def emb(x):
    st=E.create_stream(); st.accept_waveform(sr,x); st.input_finished(); v=np.array(E.compute(st)); return v/np.linalg.norm(v)
def f0(x):
    r=[]
    for i in range(0,len(x)-1280,320):
        w=x[i:i+1280]
        if np.sqrt((w**2).mean())<.03: continue
        a=np.fft.irfft(abs(np.fft.rfft(w*np.hanning(1280),4096))**2); k=32+a[32:123].argmax()
        if a[k]/a[0]>.5: r.append(sr/k)
    return np.median(r) if r else 0
x=load(''+(__import__('os').environ.get('V') or '/tmp/v/voix-fin.mp3')+''); b=x[:int(56.2*sr)]; L=int(2.15*sr)
segs=[b[i:i+L] for i in range(0,len(b)-L,int(1.08*sr))]; V=np.array([emb(q) for q in segs]); 
sc=[]
for i,v in enumerate(V):
    c=np.delete(V,[j for j in(i-1,i,i+1) if 0<=j<len(V)],0).mean(0); sc.append(v@c/np.linalg.norm(c))
sc=np.array(sc); c=V.mean(0); c/=np.linalg.norm(c)
print('corps: médiane %.3f, min %.3f, 10e %.3f'%(np.median(sc),sc.min(),np.percentile(sc,10))); print(' '.join(f'{i*1.08:.0f}s:{a:.2f}/{f0(q):.0f}' for i,(a,q) in enumerate(zip(sc,segs))))
fin=x[int(56.2*sr):]; print('fin ajoutée: %.3f, hauteur %.0f'%(emb(fin)@c,f0(fin)))
for a,z in((53.3,56.2),(0,3)): q=x[int(a*sr):int(z*sr)]; print(a,z,'%.3f'%(emb(q)@c),'%.0f'%f0(q))
for f in sys.argv[1:]: q=load(f); print(f,'%.3f'%(emb(q)@c),'%.0f'%f0(q))
