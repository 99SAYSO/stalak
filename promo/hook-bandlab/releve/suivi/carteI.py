from carteG import *
k=lambda t,a,b:min(1,max(0,(t-a)/(b-a))); mix=lambda a,b,u:a+(b-a)*u; io=lambda x:x*x*(3-2*x); out=lambda x:1-(1-x)**3
FIN={0:[-4.93,-2.70,-.69,-.15,0,.52],1:[-2.66,-1.71,-.42,-.15,0,.237],2:[-.07,-1.33,.21,-.15,0,-.017],3:[2.40,-1.70,.54,-.15,0,-.288],4:[4.68,-2.73,.77,-.15,0,-.56]}
def dep(n,c): # estimation de départ : l'ancien mouvement
    f=n
    if c==2:
        a=np.array(json.load(open('/tmp/carC6.json'))[211-177][1]); e=0 if f<212 else io(k(f,211.7,216.5)); return list(a+(np.array(FIN[2])-a)*e)
    if c==1:
        t=[212.5,213,214,215,216,217,218,219,221,224]; X=np.interp(f,t,[-.15,-.267,-.653,-1.19,-1.585,-1.877,-2.09,-2.247,-2.39,-2.45]); Y=np.interp(f,t,[.36,.36,.352,.198,.076,-.116,-.24,-.32,-.35,-.35]); Q=np.interp(f,t,[-.03,-.008,.036,.113,.17,.207,.228,.24,.247,.25]); return [CX+X-.15,CY+Y,-.42,-.15,0,Q]
    e={0:lambda:out(k(f,223.5,229)),3:lambda:np.interp(f,[217.2,218,219,220,221,222,223,224],[0,.22,.45,.7,.84,.92,.97,1]),4:lambda:np.interp(f,[224.8,225,226,227,228,229,230,231,232,234],[0,.02,.3,.54,.71,.83,.9,.945,.975,1])}[c]()
    A=np.array(FIN[1 if c==0 else 2]); B=np.array(FIN[c]); p=A+(B-A)*e; p[2]=B[2]; return list(p)
if __name__=='__main__':
    J=[]
    for c,a in ((2,212),(1,213),(3,217),(0,224),(4,225)):
        for n in range(a,235): J.append((n,c,dep(n,c),(.6,.6,.6,.03 if c==2 and n<217 else .006,.02 if c==2 and n<217 else .006,.15),7))
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(un3,J))
    json.dump([r[:4] for r in R],open('/tmp/eventail6.json','w')); 
    for r in R: print(r[0],'carte',r[1],None if r[2] is None else np.round(r[2],3),r[3:5],r[5] and {k:v[0] for k,v in r[5].items()})
