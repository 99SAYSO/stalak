from suivi import *
O={}
def go(nom,n0,quad,ar,a,b,**k):
    m=Mod(n0,quad,ar,**k); r={**m.suis(n0,m.H,b),**m.suis(n0,m.H,a)}; O[nom]={n:r[n][0].round(2).tolist() for n in sorted(r)}; print(nom,min(r),max(r),'inl',min(v[1] for v in r.values()),'res',round(max(v[2] for v in r.values()),2)); return m
import ic
go('icA',20,ic.quad(fr(20)),1,0,80,cap=False)
go('icJ',560,ic.quad(fr(560)),1,539,585,cap=False)
go('icB',100,[[91,426],[350,424],[350,683],[98,696]],1,81,162)
go('telB',100,[[316,454],[604,432],[611,1017],[322,988]],.485,81,162)
mC=go('telC',172,[[203,388],[550,408],[525,1107],[158,1096]],.5,163,212)
go('carC',200,[[361,433],[699,471],[618,1141],[266,1090]],.5,177,213)
go('calD',275,[[107,505],[601,516],[603,1082],[88,1072]],.886,255,282)
go('icE',292,[[303,405],[450,412],[450,553],[299,545]],1,283,344)
go('telE',292,[[213,536],[494,541],[494,1129],[199,1131]],.485,283,304)
pC=[(480,572),(475,737),(470,905),(263,625),(253,793),(243,965)]
qG=[(478,523),(472,684),(466,850),(261,575),(251,740),(242,908)]
H=hom(pC,qG)@mC.H; r={}
r.update(mC.suis(412,H,425)); r.update(mC.suis(412,H,400)); O['telG']={n:r[n][0].tolist() for n in sorted(r)}; print('telG',min(r),max(r))
H=hom([(480,572),(475,737),(470,905),(253,793),(215,895)],[(480,491),(492,664),(494,847),(248,740),(215,855)])@mC.H; q=proj(H,mC.C); print('G2 quad',q.round())
go('telG2',448,proj(H,mC.C),.5,448,448) if 0 else None
m=Mod(440,q,.5); r={**m.suis(440,m.H,452),**m.suis(440,m.H,426)}; O['telG2']={n:r[n][0].tolist() for n in sorted(r)}; print('telG2',min(r),max(r))
go('telH',490,[[213,476],[500,477],[504,1060],[211,1057]],.485,453,495,cap=False)
go('calI',530,[[126,558],[572,548],[585,1055],[125,1063]],.886,511,538,cap=False)
mK=go('icK',620,[[160,507],[564,507],[564,910],[162,910]],1,592,648,cap=False)
for n0 in (396,354):
    H0=hom(mK.C,[[x*720/195 for x in p] for p in ([(26,139),(139,139),(139,254),(26,254)] if n0==396 else [(39,142),(150,142),(150,258),(39,258)])])
    r={**mK.suis(n0,H0,399),**mK.suis(n0,H0,345)}; print('icF',n0,min(r,default=0),max(r,default=0)); O.setdefault('icF',{}).update({n:r[n][0].tolist() for n in r})
json.dump(O,open('quads.json','w'))
