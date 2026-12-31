import json
P='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'; M=json.load(open(P)); T=json.load(open('/tmp/telG.json'))
g=M['telG']; a=T['G']
for n in (422,423,424,425): g['v'][n-400]=[round(x,4) for x in a[str(n)]]
h=M['telG2']; b=T['G2']
for n in range(426,438): h['v'][n-426]=[round(x,4) for x in b[str(n)]]
h['v'][0][3],h['v'][0][5]=-.30,-.33
o=h['v'][440-426]; p=h['v'][437-426]
for n in (438,439): u=(n-437)/3; h['v'][n-426]=[round(p[i]+(o[i]-p[i])*u,4) for i in range(6)]
json.dump(M,open(P,'w'))
