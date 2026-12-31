# vue de face d'un téléphone grâce à la matrice exportée : fonctions communes
import cv2,numpy as np,json
D=9.6/np.tan(np.radians(19)); T=json.load(open('/tmp/tels.json'))
DIM={'telB':(5.059,9.9,.2535),'telE':(4.656,9.6,.246),'telG':(5.314,10.4,.266),'telH0':(4.7,9.4,.241),'telH1':(4.7,9.4,.241),'telH2':(5.3,10.6,.271),'telI0':(4.365,9,.231),'telI1':(4.365,9,.231),'telK0':(4.365,9,.231),'telK1':(4.365,9,.231)}
def proj(n,f,P): # points locaux [...,3] -> px 720
    M=np.array(T[n][str(f)]).reshape(4,4).T; P=np.asarray(P,float); W=P@M[:3,:3].T+M[:3,3]; s=D/(D-W[...,2]); return np.stack([(540+W[...,0]*100*s)/1.5,(960-W[...,1]*100*s)/1.5],-1)
def monde(n,f,P): M=np.array(T[n][str(f)]).reshape(4,4).T; return np.asarray(P,float)@M[:3,:3].T+M[:3,3]
def vue(img,n,f,z,u0,v0,u1,v1,k):
    e=img.shape[1]/720; w,h=int(round((u1-u0)*k)),int(round((v1-v0)*k)); src=proj(n,f,[[u0,v1,z],[u1,v1,z],[u1,v0,z],[u0,v0,z]])*e; H=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(src)); return cv2.warpPerspective(img,H,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
def orig(f): return cv2.imread('/tmp/rh/%04d.png'%f)
