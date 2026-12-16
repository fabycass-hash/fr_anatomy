"""Generate approximate study labels on the Visible Human CT. Input: CT numpy stack, Dataset297 checkpoint, output numpy file."""
import torch as t,numpy as np,sys
from torch import nn
from dynamic_network_architectures.architectures.unet import PlainConvUNet
t.set_num_threads(4)
t.serialization.add_safe_globals([(np._core.multiarray.scalar,'numpy.core.multiarray.scalar'),np.dtype,np.dtypes.Float64DType,np.dtypes.Float32DType])
weights=t.load(sys.argv[2],map_location='cpu',weights_only=True)['network_weights']
net=PlainConvUNet(1,5,[32,64,128,256,320],nn.Conv3d,3,[1,2,2,2,2],2,118,2,True,nn.InstanceNorm3d,{'affine':True},nonlin=nn.LeakyReLU,nonlin_kwargs={'inplace':True})
net.load_state_dict(weights)
net.eval()
v=np.load(sys.argv[1])
# Axial display is right-to-left and anterior-to-posterior. Reorient to RAS.
x=t.tensor(v[:,::-1,::-1].astype('f'))[None,None]
x=nn.functional.interpolate(x,(625,173,163),mode='trilinear',align_corners=False)
x=((x-1024).clamp(-1004,1588)+50.387)/503.392
out=t.zeros(x.shape[2:],dtype=t.uint8)
score=t.zeros_like(out,dtype=t.float32)
patch=(112,112,128)
axes=[t.linspace(-1,1,n) for n in patch]
w=t.exp(-4*sum(z**2 for z in t.meshgrid(*axes,indexing='ij')))
with t.inference_mode():
 for i in np.linspace(0,513,8).round().astype(int)[::-1]:
  for j in (0,61):
   for k in (0,35):
    ix=np.s_[i:i+112,j:j+112,k:k+128]
    pred=net(x[(0,0)+ix][None,None])
    prob,lab=pred.softmax(1)[0].max(0)
    replace=prob*w>score[ix]
    score[ix][replace]=(prob*w)[replace]
    out[ix][replace]=t.where(prob>.5,lab,0)[replace].byte()
  print(i, out[i:i+60].unique().tolist(),flush=True)
  np.save(sys.argv[3],out.numpy()[:,::-1,::-1])
