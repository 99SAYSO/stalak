# fitA.py : ajoute à la table « tuiles » de sol-aj.json la correction (en perspective, 8 nombres) mesurée par murA.py (remise à zéro avec « zero »)
import json,sys,numpy as np
D='/home/user/stalak/promo/hook-bandlab/assets/sol-aj.json'; J=json.load(open(D)); M={int(k):v for k,v in json.load(open('/tmp/murA.json')).items()}
C={'h0':(127,388),'h1':(380,388),'h3':(643,388),'b3':(650,932),'g1':(29,590),'g2':(29,880)}
def mat(p): return np.array([[1+p[0],p[1],p[2]],[p[3],1+p[4],p[5]],[p[6],p[7],1]])
def fit(f,L):
    A=[];B=[];P=[]
    for n,(cx,cy) in C.items():
        dx,dy,v=L[n]; u,w=(cx-360)/300,(cy-640)/300
        if 55<=f<=62 and n in('h1','h3'): continue
        if v<(.62 if n=='b3' else .75 if n=='g2' else .84 if n=='h3' else .9): continue
        if n not in('g1','g2') or (n=='g2' and v>.97): A.append([u,w,1,0,0,0,-u*u,-u*w]); B.append(dx/300); P.append(.5 if n=='g2' else 1)
        if not(n=='g1' and v<.95): A.append([0,0,0,u,w,1,-w*u,-w*w]); B.append(dy/300); P.append(1.5 if n=='b3' else .5 if n=='g1' else 1)
    A=np.array(A,float);B=np.array(B);P=np.array(P); r=np.diag([.1,.2,.02,.1,.05,.02,.04,.3]); x=np.linalg.solve(A.T@(A*P[:,None])+r,A.T@(B*P)); return x,np.round((A@x-B)*300,1)
T={'A':{},'J':{}}
for f in sorted(M):
    x,e=fit(f,M[f]); g='A' if f<200 else 'J'; K=J['tuiles'][g]
    old=np.array([np.interp(f,K[0],K[i]) for i in range(1,9)]) if 'zero' not in sys.argv else np.zeros(8)
    N=mat(x)@mat(old); N/=N[2,2]; T[g][f]=np.array([N[0,0]-1,N[0,1],N[0,2],N[1,0],N[1,1]-1,N[1,2],N[2,0],N[2,1]]); print(f,'px',np.round(x*300,1).tolist(),'restes',e.tolist())
for g in T: F=sorted(T[g]); J['tuiles'][g]=[F]+[[round(float(T[g][f][i]),5) for f in F] for i in range(8)]
json.dump(J,open(D,'w'),separators=(',',':'))
