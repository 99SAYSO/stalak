import cv2,numpy as np,json
out={}
for n in range(496,538):
    s=cv2.imread(f'rh/{n:04d}.png').astype(float); p=s[:,:,0]-s[:,:,1]  # violet : bleu bien plus fort que vert
    # haut et bas de la barre au milieu
    G=[];Dr=[]
    for y in range(486,540):
        l=p[y]; c=330
        if l[c]<90: continue
        a=None
        for x in range(c,40,-1):
            if l[x-1]<90<=l[x]: a=x-(l[x]-90)/(l[x]-l[x-1]); break
        b=None
        for x in range(c,680):
            if l[x+1]<90<=l[x]: b=x+(l[x]-90)/(l[x]-l[x+1]); break
        if a is not None: G.append(a)
        if b is not None: Dr.append(b)
    G=np.array(G); Dr=np.array(Dr); g=np.percentile(G,12); d=np.percentile(Dr,88)
    # bord haut à x=200 et x=520
    h=[]
    for x in (180,330,480):
        # le mur au dessus est violet clair (g eleve) ; la barre a g faible
        col=s[470:540,x,1]; k=None
        for i in range(1,70):
            if col[i]<45<=col[i-1]: k=470+i-1+(col[i-1]-45)/(col[i-1]-col[i]); break
        h.append(k)
    out[n]=(g,d); w=d-g; print(n,'g %.1f d %.1f larg %.1f z=%.2f'%(g,d,w,27.88-1858.7*7.86/w),'haut',[None if q is None else round(q,1) for q in h])
json.dump(out,open('barI.json','w'))
