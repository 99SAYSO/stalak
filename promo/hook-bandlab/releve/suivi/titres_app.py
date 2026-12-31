import cv2,numpy as np,sys; sys.path.insert(0,'/tmp'); from titres import SEG,L,masque
# façon d'apparaître : taille, place et opacité de chaque titre sur ses premières images, par rapport à lui-même une fois posé
for nom,a,b,c in SEG:
    ref=np.min([masque(L(n),c) for n in range(min(a+4,b-1),min(a+9,b))],0)[95:430,20:672]; fg=np.percentile(ref,99.3); bg=np.percentile(ref,30); R=((ref-bg)/(fg-bg)).clip(0,1); R=((R-.5)*2).clip(0,1); o=[]
    for n in (a,a+1,a+2,a+3):
        X=masque(L(n),c)[95:430,20:672]; f2=np.percentile(X,99.3); X=((X-bg)/(fg-bg)).clip(0,1.05); op=float(np.median(X[R>.95])); X=((X/max(op,.2)-.5)*2).clip(0,1); M=np.eye(2,3,dtype=np.float32); m=(cv2.dilate((R>.02).astype(np.uint8),np.ones((15,15)))*255)
        try:
            cc,M=cv2.findTransformECC(R.astype(np.float32),X.astype(np.float32),M,cv2.MOTION_AFFINE,(3,120,1e-7),m,5); s=float((M[0,0]+M[1,1])/2)
            # point fixe
            try: px=np.linalg.solve(np.eye(2)-M[:,:2],M[:,2])+[20,95] if abs(s-1)>2e-3 else [np.nan]*2
            except Exception: px=[np.nan]*2
            o.append((n,round(s,4),round(float(M[0,0]),4),round(float(M[1,1]),4),round(op,2),[round(float(v)) if v==v else None for v in px],round(float(cc),3)))
        except cv2.error: o.append((n,'?'))
    print(nom,*o)
