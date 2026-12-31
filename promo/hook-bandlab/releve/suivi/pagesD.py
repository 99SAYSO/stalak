import sys; sys.path.insert(0,'/tmp')
from suivi import *
M=Mod(240,[[126,506],[602,520],[570,1060],[104,1030]],6.94/7.84,cap=False)
def essai(n0,quad,suite):
    M=Mod(n0,quad,6.94/7.84,cap=False); 
    # le masque écarte le bas droite (logo devant)
    print(n0,'points',len(M.p)); r=M.suis(n0,M.H,suite,8)
    for n,(q,i,e) in r.items(): print(n,q.round().astype(int).tolist(),i,round(float(e),2))
essai(241,[[204,489],[688,560],[640,1120],[112,1030]],248)
essai(250,[[0,560],[470,480],[532,1040],[0,1120]],256)
