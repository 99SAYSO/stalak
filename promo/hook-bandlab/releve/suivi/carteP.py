# écrit assets/cartes.json : la place et l'angle des cinq cartes à chaque image du plan gris
import json,numpy as np
C6={r[0]:r[1] for r in json.load(open('/tmp/carC6.json'))}; CA={int(k):v for k,v in json.load(open('/tmp/calme.json')).items()}
E=lambda u: float(np.interp(u,range(9),[0,.247,.498,.688,.812,.911,.963,.993,1]))
def calme(c,n): x=CA[c]; d=n-234; pz={1:.025}.get(c,.0375); return [x[0]+(x[4]*d if c in (1,2) else 0),x[1]+(x[5]*d if c in (1,2) else 0),x[2]+pz*d,-.15,-.01,x[3]]
def cercle(c,n,t0):
    f=calme(c,n); m=calme(2,n); th=m[5]+(f[5]-m[5])*E(n-t0); e=(np.sin(th)-np.sin(m[5]))/(np.sin(f[5])-np.sin(m[5])); g=(np.cos(m[5])-np.cos(th))/(np.cos(m[5])-np.cos(f[5])); return [m[0]+(f[0]-m[0])*e,m[1]+(f[1]-m[1])*g,f[2],-.15,-.01,th]
T={}
# carte principale
v={176:[.22,-1.19,4.85,-.26,-.06,-.07],177:[.583,-1.332,4.576,-.257,-.09,-.107],178:[.866,-1.43,4.396,-.254,-.123,-.136]}
for n in range(179,212): v[n]=C6[n]
v.update({212:[1.395,-1.586,4.561,-.25,-.018,-.102],213:[1.106,-1.525,3.659,-.24,-.016,-.085],214:[.768,-1.47,2.552,-.21,-.015,-.063],215:[.403,-1.42,1.424,-.185,-.014,-.045],216:[.117,-1.357,.276,-.165,-.013,-.028],217:[-.107,-1.333,-.17,-.145,-.012,-.019],218:[-.106,-1.333,-.32,-.15,-.011,-.018],219:[-.1,-1.333,-.35,-.15,-.01,-.018]})
for n in range(220,237): v[n]=calme(2,n)
# lissage léger de la dérive 184 à 210
A=np.array([v[n] for n in range(180,212)]); B=A.copy()
for i in range(5,len(A)-1): w=A[max(0,i-3):min(len(A),i+4)]; t=np.arange(max(0,i-3),min(len(A),i+4)); B[i]=[np.polyval(np.polyfit(t,w[:,j],1),i) for j in range(6)]
for i,n in enumerate(range(180,212)): v[n]=B[i].tolist()
T[2]=(176,v)
v={213:[-.3,-1.15,-.55,-.15,-.01,-.018],214:[-.862,-1.195,-.6,-.15,-.01,.053],215:[-1.371,-1.36,-.6,-.15,-.01,.107],216:[-1.788,-1.449,-.62,-.15,-.01,.165],217:[-2.1,-1.495,-.62,-.15,-.01,.208],218:[-2.3,-1.585,-.62,-.15,-.01,.227],219:[-2.45,-1.612,-.61,-.15,-.01,.241],220:[-2.53,-1.627,-.61,-.15,-.01,.249]}
for n in range(221,237): v[n]=calme(1,n)
T[1]=(213,v)
v={217:[-.107,-1.333,-.13,-.145,-.012,-.019],218:[.526,-1.357,-.1,-.15,-.01,-.0855],219:[1.105,-1.425,-.055,-.15,-.01,-.1525],220:[1.583,-1.499,0,-.15,-.01,-.2035],221:[1.905,-1.569,.045,-.15,-.01,-.2378],222:[2.13,-1.637,.075,-.15,-.01,-.264],223:[2.272,-1.676,.1,-.15,-.01,-.278],224:[2.347,-1.698,.133,-.15,-.01,-.286],225:[2.38,-1.704,.17,-.15,-.01,-.2885]}
for n in range(226,237): v[n]=calme(3,n)
T[3]=(217,v)
T[4]=(225,{n:cercle(4,n,224.8) for n in range(225,237)}); T[0]=(223,{n:cercle(0,n,221.8) for n in range(223,237)})
out=[{'a':T[c][0],'v':[[round(float(x),4) for x in T[c][1][n]] for n in range(T[c][0],max(T[c][1])+1)]} for c in range(5)]
json.dump(out,open('/home/user/stalak/promo/hook-bandlab/assets/cartes.json','w'),separators=(',',':'))
for c in (0,4): print(c,[(n,np.round(np.array(T[c][1][n])[[0,1,2,5]],2).tolist()) for n in range(T[c][0],T[c][0]+8)])
