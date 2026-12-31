import sys; sys.path.insert(0,'/tmp'); from solD3 import *
Z=np.load('/tmp/solT.npz'); R={int(k):np.array(v) for k,v in json.load(open('/tmp/solR.json')).items()}
def rendu(f):
    w=poids(f); T=sum(Z[n][...,:3]*v for n,v in w.items()); x,y=np.meshgrid(np.arange(720.),np.arange(Y0,1280.))
    # inverse de W2 : image -> référence
    a,b,c,d,e,ff=R[f][:6]; A=np.array([[1+a,b,c],[d,1+e,ff],[0,0,1]]); Ai=np.linalg.inv(A); U,V=(x-XC)/E,(y-YC)/E; X=(Ai[0,0]*U+Ai[0,1]*V+Ai[0,2])*E+XC; Y=(Ai[1,0]*U+Ai[1,1]*V+Ai[1,2])*E+YC
    return cv2.remap(T.astype(np.float32),(X+72).astype(np.float32),(Y-940).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
if __name__=='__main__':
    c=lambda i:np.clip((i-150)*2.55,0,255).astype(np.uint8)
    cv2.imwrite('/tmp/texS.jpg',np.vstack([c(Z[n][...,:3]) for n in ('a0','a1','a2','j0','j1')])[::1])
    F=[0,12,30,58,61,70,540,572]; H=[]
    for k in (0,4):
        H+=[np.hstack([cv2.resize(c(img(f)),(480,233)) for f in F[k:k+4]]),np.hstack([cv2.resize(c(rendu(f)),(480,233)) for f in F[k:k+4]])]
    cv2.imwrite('/tmp/solV.jpg',np.vstack(H))
