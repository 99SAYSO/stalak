import sys; sys.path.insert(0,'/tmp'); from ecranG import *
L=[]; T={}
for f in (82,84,86,88,90,93,96,100,104,108,112,116,120):
    q=face('telB',f,4.74,9.58); T[f]=q; g=cv2.resize(q,(155,320),interpolation=cv2.INTER_AREA); g=np.clip((g/255.)**.6*255*1.5,0,255).astype(np.uint8); cv2.putText(g,str(f),(5,316),0,.5,(0,255,255),1); L.append(g)
cv2.imwrite('/tmp/v/bandeB.jpg',np.hstack(L),[1,92])
# profil de la bande : rangées sans étiquette, moyenne par colonne
for y0,y1 in ((205,232),(1000,1016),(1100,1180)):
    for f in (84,90,96,104,112,120):
        q=T[f].astype(float)[y0:y1]; print(y0,f,[int(round(np.median(q[:,x-12:x+12].mean(2)))) for x in range(20,620,48)])
for f in (84,90,96,120): print(f,'couleur bande bas',np.median(T[f][1100:1180,40:70].reshape(-1,3),0)[::-1],'hors bande',np.median(T[f][1100:1180,520:560].reshape(-1,3),0)[::-1])
