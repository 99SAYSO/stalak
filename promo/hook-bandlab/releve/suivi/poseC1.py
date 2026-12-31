import sys; sys.path.insert(0,'/tmp'); from poseC import *
def main():
    with ProcessPoolExecutor(4) as ex: O=list(ex.map(orig,range(163,216)))
    np.save('/tmp/origC.npy',np.array(O))
    for n,o in zip(range(163,216),O): print(n,np.round(o,1))
if __name__=='__main__': main()
