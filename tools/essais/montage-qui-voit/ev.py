import json,sys,os,numpy as np
sys.path.insert(0,'/tmp/w');import plan as P
o=json.load(open('/tmp/w/js.json'))
for i,p in enumerate(['normal','pose','nerveux']):
  A,B=[[P.rep(c) for c in o[k][i*60:i*60+60]] for k in('avant','apres')]
  for n,Z in(('avant',A),('apres',B)): print(p,n,'hidden',round(np.mean([z['hidden'] for z in Z]),1),'land',round(np.mean([z['land'] for z in Z]),2),'cuts',np.mean([z['cuts'] for z in Z]).round(2),'use',np.mean([z['use'] for z in Z],0).round())
  print('  better',sum(b['hidden']<a['hidden'] for a,b in zip(A,B)),'worse',sum(b['hidden']>a['hidden'] for a,b in zip(A,B)),'distinct',*[len({str(c) for c in o[k][i*60:i*60+30]}) for k in('avant','apres')])
