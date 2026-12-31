# Depth Anything V2 Small, weights read back from the ONNX file in 8 bits, written again as TFLite for the engine MediaPipe. dav.py <w> <h> <out> [full]
import sys,numpy as np,onnx,onnxruntime as ort,tensorflow as tf
from onnx import numpy_helper as nh, helper
W,H,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; FULL='full' in sys.argv
gw,gh=W//14,H//14; m=onnx.load('/tmp/dep/int8.onnx'); g=m.graph; I={i.name:nh.to_array(i) for i in g.initializer}
def P(n): 
    a=I.get(n+'_h'); a=I[n] if a is None else a; return a.astype(np.float32)
mm=[]
for n in g.node:
    if n.op_type=='MatMulNBits':
        q=I[n.input[1]].astype(np.float32); s=I[n.input[2]].astype(np.float32).reshape(q.shape[0],q.shape[1]); assert len(n.input)<4 or not n.input[3]; mm.append(((q-128)*s[...,None]).reshape(q.shape[0],-1))
# the places of the squares, as the ONNX file works them out for this size
for n in ('/Cast_5_output_0','/depth_head/output_conv1/Conv_output_0'): g.output.append(helper.make_tensor_value_info(n,1,None))
so=ort.SessionOptions(); so.log_severity_level=3; S=ort.InferenceSession(m.SerializeToString(),so)
pos=S.run(['/Cast_5_output_0'],{'image':np.zeros((1,3,H,W),np.float32)})[0]; assert pos.shape==(1,gh*gw+1,384),pos.shape
c=lambda a:tf.constant(np.asarray(a,np.float32)); eps=[a.f for n in g.node if n.op_type=='LayerNormalization' for a in n.attribute if a.name=='epsilon'][0]
def norm(x,n): 
    u=x-tf.reduce_mean(x,-1,keepdims=True); return u*tf.math.rsqrt(tf.reduce_mean(u*u,-1,keepdims=True)+eps)*c(P(n+'.weight'))+c(P(n+'.bias'))
def fc(x,w,b): return tf.matmul(x,c(w.T))+c(b)
def conv(x,n,s=1,p='SAME',bias=True):
    w=P(n+'.weight').transpose(2,3,1,0); r=tf.nn.conv2d(x,c(w),s,p if p=='SAME' or p=='VALID' else [[0,0],[p,p],[p,p],[0,0]]); return r+c(P(n+'.bias')) if bias else r
def up(x,n,s):
    w=P(n+'.weight').transpose(2,3,1,0); b,h,k,_=x.shape; return tf.nn.conv2d_transpose(x,c(w),[1,h*s,k*s,w.shape[2]],s,'VALID')+c(P(n+'.bias'))
size=lambda x,h,w:tf.compat.v1.image.resize_bilinear(x,[h,w],align_corners=True)
N=gh*gw+1; D='depth_head.scratch.'
def rcu(x,n): return conv(tf.nn.relu(conv(tf.nn.relu(x),n+'.conv1')),n+'.conv2')+x
def net(x):
    x=(x-c([.485,.456,.406]))/c([.229,.224,.225]); x=tf.reshape(conv(x,'pretrained.patch_embed.proj',14,'VALID'),[1,N-1,384]); x=tf.concat([c(P('pretrained.cls_token')),x],1)+c(pos); outs=[]
    for i in range(12):
        b=f'pretrained.blocks.{i}.'; w=mm[4*i:4*i+4]; y=norm(x,b+'norm1'); Q=[]
        for j in range(3): Q.append(tf.transpose(tf.reshape(fc(y,w[0][384*j:384*j+384],P(b+'attn.qkv.bias')[384*j:384*j+384]),[1,N,6,64]),[0,2,1,3]))
        a=tf.nn.softmax(tf.matmul(Q[0]*.125,Q[1],transpose_b=True)); y=tf.reshape(tf.transpose(tf.matmul(a,Q[2]),[0,2,1,3]),[1,N,384])
        x=x+fc(y,w[1]*P(b+'ls1.gamma')[:,None],P(b+'attn.proj.bias')*P(b+'ls1.gamma')); y=norm(x,b+'norm2')
        y=tf.nn.gelu(fc(y,w[2],P(b+'mlp.fc1.bias'))); x=x+fc(y,w[3]*P(b+'ls2.gamma')[:,None],P(b+'mlp.fc2.bias')*P(b+'ls2.gamma'))
        if i in (2,5,8,11): outs.append(norm(x,'pretrained.norm'))
    L=[conv(tf.reshape(o[:,1:],[1,gh,gw,384]),f'depth_head.projects.{k}') for k,o in enumerate(outs)]
    L[0]=up(L[0],'depth_head.resize_layers.0',4); L[1]=up(L[1],'depth_head.resize_layers.1',2); L[3]=conv(L[3],'depth_head.resize_layers.3',2,1); L=[conv(l,D+f'layer{k+1}_rn',bias=False) for k,l in enumerate(L)]
    p=None
    for k in (4,3,2,1):
        r=D+f'refinenet{k}'; o=L[k-1]; p=o if p is None else p+rcu(o,r+'.resConfUnit1'); p=rcu(p,r+'.resConfUnit2'); h,w=(L[k-2].shape[1:3] if k>1 else (gh*8,gw*8)); p=conv(size(p,h,w),r+'.out_conv')
    p=conv(p,D+'output_conv1'); p=size(p,H,W) if FULL else p; return tf.nn.relu(conv(tf.nn.relu(conv(p,D+'output_conv2.0')),D+'output_conv2.2'))

from PIL import Image
im=[np.asarray(Image.open(f).convert('RGB').resize((W,H),Image.BILINEAR),np.float32)/255 for f in ('f1.png','f2.png')]; ref=[S.run(['depth'],{'image':((i-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)})[0].reshape(H,W) for i in im]
big=lambda z:np.asarray(Image.fromarray(z).resize((W,H),Image.BILINEAR)); cor=lambda a,b:round(float(np.corrcoef(a.ravel(),b.ravel())[0,1]),5)
f=tf.function(net,input_signature=[tf.TensorSpec([1,H,W,3],tf.float32,name='image')])
print('tf',[cor(big(f(i[None]).numpy()[0,...,0]),r) for i,r in zip(im,ref)])
C=tf.lite.TFLiteConverter.from_concrete_functions([f.get_concrete_function()]); C.optimizations=[tf.lite.Optimize.DEFAULT]; b=C.convert(); open(OUT,'wb').write(b); print(len(b)/1e6,'Mo')
import time; from ai_edge_litert.interpreter import Interpreter; it=Interpreter(model_content=b,num_threads=1); it.allocate_tensors(); ii,oo=it.get_input_details()[0]['index'],it.get_output_details()[0]['index']; z=[]
for i in im: it.set_tensor(ii,i[None]); t=time.time(); it.invoke(); z.append(it.get_tensor(oo)[0,...,0]); print('ms',round((time.time()-t)*1e3))
print('lite',[cor(big(q),r) for q,r in zip(z,ref)],z[0].shape,z[0].min(),z[0].max())
n=lambda a:((a-a.min())/(a.max()-a.min())*255).astype(np.uint8); Image.fromarray(np.hstack([np.hstack([(i.mean(-1)*255).astype(np.uint8),n(r),n(big(q))]) for i,r,q in zip(im,ref,z)])).save(OUT+'.png')
import collections; from ai_edge_litert import schema_py_generated as Sc; mo=Sc.ModelT.InitFromPackedBuf(b,0); nm={v:k for k,v in vars(Sc.BuiltinOperator).items() if isinstance(v,int)}; print({nm[mo.operatorCodes[k].builtinCode]+' v'+str(mo.operatorCodes[k].version):v for k,v in collections.Counter(o.opcodeIndex for o in mo.subgraphs[0].operators).items()})
