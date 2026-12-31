from puces import comps
for n in range(120,163,2):
    R=sorted([(y,c,h) for c,x,y,w,h,a,f,b,e in comps(n) if abs(a)<=5 and 440<x<500 and w>225 and h>40]); print(n,' '.join(f'{c}@{y}({h})' for y,c,h in R))
