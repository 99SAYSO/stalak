import sys,json,numpy as np
sys.path.insert(0,'/tmp'); from cotesH import *
T=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json'))['telH']; F,D=1858.7,27.88
C={n:T['v'][n-T['a']] for n in range(470,497) if n-T['a']<len(T['v'])}
print('centre z:',{n:round(v[2],2) for n,v in C.items()}); print('centre h px:',{n:round(F*10.6/(D-v[2])) for n,v in C.items()}); print('centre cx,cy:',{n:(round(360+F*v[0]/(D-v[2])),round(640-F*v[1]/(D-v[2]))) for n,v in C.items()}); print('angles',{n:np.round(v[3:],3).tolist() for n,v in C.items()})
# rapport de taille trouvé aux images nettes
for n,hg,hd in((475,550.3,541.6),(476,528.8,525.2),(477,520.7,514.3)): h=F*10.6/(D-C[n][2]); print(n,'rapport gauche',round(hg/h,3),'droite',round(hd/h,3))
