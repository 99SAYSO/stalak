import cv2,numpy as np
def lig(fr,box,l,k=1,d='rh',pas=50,grille=True,W=720):
    r=[]
    for n in fr:
        x0,y0,x1,y1=box[n] if isinstance(box,dict) else box
        s=cv2.imread(f'{d}/{n:04d}.'+('png' if d=='rh' else 'jpg')); s=cv2.resize(s,(720,1280)) if s.shape[1]!=720 else s
        P=300; s=cv2.copyMakeBorder(s,P,P,P,P,cv2.BORDER_CONSTANT,value=(60,60,60))
        im=cv2.resize(s[y0+P:y1+P,x0+P:x1+P],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
        if grille:
            for x in range((x0+pas-1)//pas*pas,x1,pas): cv2.line(im,(int((x-x0)*k),0),(int((x-x0)*k),im.shape[0]),(0,170,0),1); cv2.putText(im,str(x),(int((x-x0)*k)+1,10),0,.36,(0,0,255),1)
            for y in range((y0+pas-1)//pas*pas,y1,pas): cv2.line(im,(0,int((y-y0)*k)),(im.shape[1],int((y-y0)*k)),(0,170,0),1); cv2.putText(im,str(y),(0,int((y-y0)*k)-1),0,.36,(0,0,255),1)
        cv2.putText(im,f'#{n}',(6,im.shape[0]-8),0,.7,(255,0,255),2); r.append(im)
    while len(r)%l: r.append(np.zeros_like(r[0]))
    return np.vstack([np.hstack(r[i:i+l]) for i in range(0,len(r),l)])
def deux(fr,box,k=1,grille=True): return np.vstack([lig(fr,box,len(fr),k,'rh',50,grille),lig(fr,box,len(fr),k,'n',50,grille)])
