import numpy as np
S=np.load('/tmp/pousT.npy'); F=list(range(314,321))
def corr(a,b,s):
    b=np.roll(b,s); k=np.isfinite(a)&np.isfinite(b); return np.corrcoef(a[k],b[k])[0,1] if k.sum()>40 else np.nan
for i in range(len(F)-1):
    c=[(corr(S[i],S[i+1],s),s) for s in range(-25,26)]; c=[x for x in c if np.isfinite(x[0])]; c.sort(reverse=True); print(F[i],'->',F[i+1],[(round(float(v),2),s) for v,s in c[:4]])
for i,f in enumerate(F): print(f,'visible',[ (int(a),int(b)) for a,b in [(np.nonzero(np.isfinite(S[i]))[0][0],np.nonzero(np.isfinite(S[i]))[0][-1])]], ' '.join('.' if np.isnan(v) else '%d'%(100*v) for v in S[i][::4]))
# spectre angulaire (partie visible 10-170)
for i,f in enumerate(F):
    v=S[i][8:172]; v=np.where(np.isfinite(v),v,0); v=v-v.mean(); P=np.abs(np.fft.rfft(v*np.hanning(v.size)))**2; k=np.arange(P.size)*360/164; print(f,'spectre (cycles par tour)',[(int(k[j]),round(float(P[j]/P.sum()),2)) for j in np.argsort(-P)[:7]])
