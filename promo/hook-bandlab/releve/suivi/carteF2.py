from carteF import *
if __name__=='__main__':
    F=[184,192,196,200,204,208]
    with ProcessPoolExecutor(4) as ex:
        for w in (4.56,4.58,4.6,4.62,4.64):
            R=list(ex.map(un,[(n,anc(n),(w,9.26),S,5) for n in F])); print(w,'écart médian',np.round([r[2] for r in R],3),'moy %.3f'%np.mean([r[2] for r in R]),np.round(R[3][4],2))
        R=list(ex.map(un,[(n,anc(n),(4.6,9.26),S,5) for n in range(177,213)]))
    json.dump([r[:2] for r in R],open('/tmp/carC6.json','w'))
    for r in R: print(r[0],np.round(r[1],3),'reste',r[2] and round(r[2],2),'points',r[3],r[4] and np.round([v if v is not None else np.nan for v in r[4]],2),'| avant',np.round(anc(r[0]),2))
