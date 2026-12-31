from carteI import *
g=lambda n:-.30+.036*(n-220)
ANG={3:{217:-.019,218:-.086,219:-.153,220:-.205,221:-.238,222:-.264,223:-.278,224:-.286},4:{225:-.022,226:-.1,227:-.26,228:-.4,229:-.468,230:-.513,231:-.539,232:-.554,233:-.559},0:{223:.245,224:.263,225:.36,226:.44,227:.48,228:.495,229:.505,230:.512,231:.516,232:.518,233:.519},1:{213:-.01,214:.03,215:.11,216:.165,217:.206,218:.226,219:.238,220:.243,221:.245,222:.245,223:.245,224:.245}}
FN={3:-.289,4:-.56,0:.52,1:.245,2:-.018}
# les cartes tournent autour d'un même point, loin sous l'écran : x et y suivent l'angle
def ici(n,c,a): 
    X={0:(-4.93,-2.70),1:(-2.63,-1.68),2:(-.08,-1.33),3:(2.40,-1.70),4:(4.68,-2.73)}; A=[(FN[i],*X[i]) for i in (0,1,2,3,4)]; A.sort(); a_=[q[0] for q in A]; return [float(np.interp(a,a_,[q[1] for q in A])),float(np.interp(a,a_,[q[2] for q in A]))]
if __name__=='__main__':
    J=[]
    for c,a in ((1,216),(2,217),(3,217),(0,223),(4,225)):
        for n in range(a,235):
            q=ANG.get(c,{}).get(n,FN[c]); J.append((n,c,[*ici(n,c,q),g(n)+.3*(c-2),-.15,-.01,q],(.35,.35,.06,.004,.004,.08),8))
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(un3,J))
    json.dump([r[:5] for r in R],open('/tmp/eventail7.json','w')); 
    for r,j in zip(R,J): print(r[0],'carte',r[1],None if r[2] is None else np.round(np.array(r[2])[[0,1,2,5]],3),'départ',np.round(np.array(j[2])[[0,1,5]],2),r[3:5],r[5] and {k:v for k,v in r[5].items()})
