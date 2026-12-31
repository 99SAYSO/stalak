# images 127 à 162 du plan B : pose du téléphone (coins des étiquettes rangées + heure + batterie) et de l'icône
import json,numpy as np,cv2
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
O=json.load(open('quads.json')); M=json.load(open('mouv.json')); f=640/np.tan(np.radians(19)); D=9.6/np.tan(np.radians(19))
def im(p,x):  # x : points locaux (n,3)
    c=x@Ro.from_euler('XYZ',p[3:]).as_matrix().T+p[:3]; z=D-c[:,2]; return np.c_[360+f*c[:,0]/z,640-f*c[:,1]/z]
E8=lambda r,W,Hh,P,x0,y0,sc: np.array([[x0+a*W/2,y0-(r-sc)*P+b*Hh/2,.42] for a,b in ((-1,1),(1,1),(1,-1),(-1,-1))])
OBS={127:{1:[(329,555.4),(597,540.3),(598,605.8),(329,618.4)],4:[(328,803),(602,797),(602,868),(328,868.7)]},
131:{2:[(305.6,542.8),(574.4,544.5),(574.4,614.2),(301.4,614.2)],6:[(294.7,887.2),(576,893.9),(574.4,964.5),(291.3,956)]},
135:{2:[(290.5,542.8),(564.3,548.7),(563.5,616),(286.3,610)],6:[(277.9,889),(562.6,895.6),(560,967),(274.5,958.6)]},
139:{2:[(286.3,540.3),(564.3,548.7),(561.8,616.7),(282.9,610)],5:[(277,803.2),(560.1,809),(557.6,880.5),(274.5,872)],3:[(282,625),(563.5,631.8),(561,700.7),(279.6,694)]},
145:{4:[(282,652),(566,662),(563.5,733),(278.7,720.6)],5:[(277.9,740),(564.3,748),(562.6,818),(275.4,808.7)]},
157:{9:[(286.3,602),(571,610),(568.5,680),(282,674)]},
161:{11:[(286.3,616),(571.9,627),(570,696),(282,687)],13:[(280.4,791),(568.5,801),(566,872),(276,864)]}}
FIX={127:((0,0),(0,0)),131:((-27,-8),(-22,2)),135:((-37,-9),(-32,6)),139:((-40,-13),(-33,5)),145:((-40,-16),(-29,4)),157:((-36,-16),(-26,7)),161:((-34,-16),(-25,8))}
p0=np.array(M['telB']['v'][126-81]); F=sorted(OBS)
def res(v,det=False):
    W,Hh,P,x0,y0,ax,ay,bx,by=v[:9]; R=[]
    for i,n in enumerate(F):
        p=v[9+7*i:15+7*i]; sc=v[15+7*i]
        for r,q in OBS[n].items(): R.append((im(p,E8(r,W,Hh,P,x0,y0,sc))-np.array(q)).ravel())
        (a,b),(c,d)=FIX[n]; R.append((im(p,np.array([[ax,ay,.25],[bx,by,.25]]))-np.array([[354+a,455+b],[568.5+c,442+d]])).ravel())
        R.append(np.array([60*(p[2]-p0[2])*.35, 90*(p[3]+.1), 6*p[5]]))   # profondeur et inclinaison : proches de la valeur suivie
        if n in(127,131,135,139): R.append([40*(sc-(1 if n==127 else 2))])
    R.append(200*(v[9:15]-p0)*np.array([1,1,1,1,1,1])); return np.concatenate(R)
v0=[4.2,1.1,1.41,0,2.41,-1.8,4.4,1.7,4.4]
for n in F: v0+=list(p0)+[{127:1,131:2,135:2,139:2,145:2.7,157:8.24,161:10.05}[n]]
s=least_squares(res,np.array(v0,float)); v=s.x; print('écart moyen px',np.abs(s.fun).mean().round(2),'max',np.abs(s.fun).max().round(1)); print('étiquette',np.round(v[:9],3))
T={}
for i,n in enumerate(F): T[n]=v[9+7*i:15+7*i]; print(n,np.round(T[n],3),'centre',im(T[n],np.zeros((1,3))).round()[0],'défil',round(v[15+7*i],2))
json.dump({str(n):list(map(float,T[n])) for n in T},open('telB2.json','w'))
