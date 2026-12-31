# bas de l'image : original et nous, éclairci, avec le bord bas de l'objet retourné pour plusieurs hauteurs de sol
import sys; sys.path.insert(0,'/tmp'); from cadres import *
dimT={'telG':(5.29,10.06),'telG2':(5.05,9.82),'telH':(5.18,10.49),'telH0':(4.866,9.892),'telH1':(4.866,9.892),'telIg':(4.37,9),'telId':(4.37,9),'telK0':(4.37,8.885),'telK1':(4.37,8.885)}
def bas(n,f,Y): # bord bas du téléphone, vu dans le miroir du sol y=Y
    m=pose(n,f); W,H=dimT[n]; P=np.stack([np.linspace(-W/2,W/2,9),np.full(9,-H/2),np.zeros(9)],1); w=P@rot(*m[3:]).T+m[:3]; w[:,1]=2*Y-w[:,1]; s=D/(D-w[:,2]); return np.stack([(540+w[:,0]*100*s)/1.5,(960-w[:,1]*100*s)/1.5],1)
if __name__=='__main__':
    k=3; y0=1080; L=[]
    for a in sys.argv[2:]:
        n,f,*Y=a.split(','); f=int(f); i=orig(f)[y0:].astype(float); g=np.clip((i/255)**.6*255*1.15,0,255).astype(np.uint8); g=cv2.resize(g,None,fx=k*.6,fy=k*.6,interpolation=cv2.INTER_CUBIC); cv2.putText(g,a[:9],(5,20),0,.6,(255,255,255),2)
        for j,Yv in enumerate(Y): q=(bas(n,f,float(Yv))-[0,y0])*k*.6; c=[(0,255,255),(0,255,0),(255,255,0),(80,80,255)][j%4]; cv2.polylines(g,[np.int32(q*8).reshape(-1,1,2)],False,c,1,cv2.LINE_AA,3)
        L.append(g)
    n=2; 
    while len(L)%n: L.append(np.zeros_like(L[0]))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[i:i+n]) for i in range(0,len(L),n)]),[1,92])
