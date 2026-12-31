from carteG import *
if __name__=='__main__':
    base=json.loads('[[-4.9,-2.785,-1.06],[-2.626,-1.706,-0.309],[-0.074,-1.332,0.21],[2.408,-1.644,0.85],[4.693,-2.784,0.542]]')
    for rx in (-.1,-.15,-.2,-.25):
        J=[(234,c,[*base[c],rx,0,FAN[c][2]],(1,1,2,.004,.004,.2),6) for c in range(5)]
        R=list(map(un3,J)); print('rx',rx,'médianes',[round(r[4],2) for r in R],'z',[round(r[2][2],2) for r in R],'xy',[(round(r[2][0],2),round(r[2][1],2)) for r in R],'rz',[round(r[2][5],3) for r in R],'détail',R[1][5],R[3][5])
