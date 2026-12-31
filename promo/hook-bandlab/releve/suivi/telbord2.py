import sys; sys.path.insert(0,'/tmp'); from telbord import *; from scipy.optimize import least_squares
P=np.array([b[1] for b in B]); DD=np.array([b[2] for b in B],float); obs={}
for f in im:
    R,t=tel(f); p=proj(P@R.T+t); a=np.array([filet(im[f],p[i],b[2],8) for i,b in enumerate(B)]); a[np.abs(a)>6]=np.nan; n=np.array([filet(nous[f],p[i],b[2],8) for i,b in enumerate(B)]); 
    obs[f]=np.array([p[i]@DD[i]+a[i] for i in range(len(B))])
# décalage du filet mesuré sur nos propres images (le filet est un peu à l'intérieur du bord)
bi=[]
for f in im:
    R,t=tel(f); p=proj(P@R.T+t); bi.append([filet(nous[f],p[i],b[2],8) for i,b in enumerate(B)])
bi=np.nanmedian(np.array(bi),0); print('biais du filet chez nous',bi.round(1))
sx=np.array([{'g':-1,'d':1}.get(b[0],0) for b in B]); sy=np.array([{'b':-1,'h':1}.get(b[0],0) for b in B])
def pred(v,f):
    R,t=pose(f); dx,dy,dz,W,H,ra,rb,rc=v; Q=P.copy(); Q[:,0]=np.where(sx!=0,sx*W/2,Q[:,0]); Q[:,1]=np.where(sy!=0,sy*H/2,Q[:,1]); r=Ro.from_euler('XYZ',[ra,rb,rc]).as_matrix(); L=Q@r.T+np.array([dx,dy,dz]); return (proj(L@R.T+t)*DD).sum(1)+bi
def res(v,brut=False):
    r=np.array([pred(v,f)-obs[f] for f in im]); return r if brut else np.concatenate([np.nan_to_num(r).ravel(),(np.array(v)-v0)*np.array([.5,.5,3,.5,.5,60,60,60])])
v0=np.array([-.049,.137,-.795,4.71,9.52,0,0,0]); s=least_squares(res,v0,loss='soft_l1',f_scale=1.); print('dx dy dz W H rx ry rz',s.x.round(4)); r=res(s.x,True); print('écart',np.sqrt(np.nanmean(r**2)).round(2)); 
for i,f in enumerate(im): print(f,{c:np.nanmean(r[i][[j for j,b in enumerate(B) if b[0]==c]]).round(1) for c in 'gdbh'})
