import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
d=sys.argv[1] if len(sys.argv)>1 else '/tmp/rh/%04d.png'
P=[('icB',92,.4165,4.9),('icB',116,.4165,4.9),('icB',150,.4165,4.9),('icD',264,.2586,3),('icD',245,.2586,3),('icE',300,.2112,2.45),('icE',330,.2112,2.45)]
for n,f,p,c in P:
    if not __import__('os').path.exists(d%f): continue
    K=400/c; h=.62*c; q=vue(cv2.imread(d%f),pose(n,f),p,p,-h,-h,h,h,K); C=int(h*K)
    for nom,(dx,dy) in (('gauche',(-1,0)),('droite',(1,0)),('haut',(0,-1)),('bas',(0,1))):
        r=[]
        for e in np.arange(.445,.56,.0075):
            x,y=C+dx*e*400+(-dy*.0)*400,C+dy*e*400; x+= (0 if dx else -.12*400); y+=(0 if dy else -.05*400)
            z=q[max(0,int(y)-(2 if dy==0 else 0)):int(y)+(3 if dy==0 else 1),max(0,int(x)-(2 if dx==0 else 0)):int(x)+(3 if dx==0 else 1)].reshape(-1,3); r.append('%02x%02x%02x'%tuple(int(v) for v in np.median(z,0)[::-1]) if len(z) else '------')
        print(n,f,'%-6s'%nom,' '.join(r))
    r=[]
    for y in (-.4,-.3,.36,.42): r.append(' '.join('%02x%02x%02x'%tuple(int(v) for v in np.median(q[int(C+y*400)-3:int(C+y*400)+4,int(C+x*400)-3:int(C+x*400)+4].reshape(-1,3),0)[::-1]) for x in (-.4,-.3,-.2,0,.2,.3,.4)))
    print('   face',' | '.join(r))
