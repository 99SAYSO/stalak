import sys; sys.path.insert(0,'/tmp'); from lamesE import *
for f in (285,290,295):
    a=pr(f,np.array([[2.35,4.675,0.],[-1.6,4.675,0.]]))
    for d in (.3,.4,.5,.6,.7,.8): b=pr(f,np.array([[2.35,4.825,-d],[-1.6,4.825,-d]])); print(f,d,(b-a).round(2).tolist())
