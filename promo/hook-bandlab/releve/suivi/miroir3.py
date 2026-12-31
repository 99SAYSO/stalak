import sys; sys.path.insert(0,'/tmp'); from miroir2 import *
for n in ('telG','telG2','telH','telH0','telH1','telIg','telId','telK0','telK1'): v=np.array([r[:6] for r in V[n]['v']]); print(n,'rx médian %.3f'%np.median(v[-20:,3]),'z %.2f'%np.median(v[-20:,2]),end=' | ')
print()
for nom,G,Y0,haut in (('H1',[('telH',[455,460,465,470])],(-7.4,-5.4),1.8),('H2',[('telH',[477,480,486,494]),('telH0',[477,480,486,494]),('telH1',[477,480,486,494])],(-8.6,-6.0),3.6),('I',[('telIg',[515,520,525,530,535]),('telId',[515,520,525,530,535])],(-9,-6.2),2.4),('K',[('telK0',[606,612,620,632,645]),('telK1',[612,620,632,645])],(-8.6,-5.8),2.4)):
    L=sum([charge2(n,F,haut) for n,F in G],[]); T=sorted([(cout2((Y,b),L),Y,b) for Y in np.arange(Y0[0],Y0[1],.04) for b in np.arange(-.12,.25,.03)],key=lambda t:t[0])[:6]; R=[]
    for _,Y,b in T: z=minimize(cout2,(Y,b),args=(L,),method='Nelder-Mead',options=dict(xatol=.002,fatol=1e-5,initial_simplex=[[Y,b],[Y+.05,b],[Y,b+.03]])); R.append((z.fun,*z.x))
    R.sort(key=lambda t:t[0]); print(nom,[('corr %.3f'%(1-a),'Y %.3f'%y,'b %.3f'%b) for a,y,b in R[:3]],flush=True)
