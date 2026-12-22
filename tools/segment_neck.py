"""Generate study masks from the Visible Human CT and TotalSegmentator 777/778/779 v2.3.0 weights."""
import sys, json, pathlib, numpy as np, torch as t
from torch import nn
from dynamic_network_architectures.architectures.unet import PlainConvUNet
t.set_num_threads(4)
t.serialization.add_safe_globals([(np._core.multiarray.scalar,'numpy.core.multiarray.scalar'),np.dtype,np.dtypes.Float64DType,np.dtypes.Float32DType])
def predict(ct, folder, task):
    plan=next(folder.glob(f'Dataset{task}*/*/plans.json'))
    params=json.loads(plan.read_text())
    cfg=params['configurations']['3d_fullres']
    stats=params['foreground_intensity_properties_per_channel']['0']
    weights=t.load(plan.parent/'fold_0/checkpoint_final.pth',map_location='cpu',weights_only=True)['network_weights']
    net=PlainConvUNet(1,6,[32,64,128,256,320,320],nn.Conv3d,cfg['conv_kernel_sizes'],cfg['pool_op_kernel_sizes'],2,13 if task==779 else 12,2,True,nn.InstanceNorm3d,{'affine':True},nonlin=nn.LeakyReLU,nonlin_kwargs={'inplace':True})
    net.load_state_dict(weights)
    net.eval()
    # Voxel centres, z caudal to cranial, mirror image rows/columns into RAS.
    z,y,x=(408,54,80) if task==777 else (383,68,70)
    dz,dy,dx=(56,116,104) if task==777 else (52,116,124)
    src=ct[z:z+dz,2*y:2*(y+dy),2*x:2*(x+dx)]
    volume=t.tensor(src[:,::-1,::-1].astype('f'))[None,None]
    shape=(dz*4,round(dy*2.5),round(dx*2.5))
    volume=nn.functional.interpolate(volume,shape,mode='trilinear',align_corners=False)
    volume=((volume-1024).clamp(stats['percentile_00_5'],stats['percentile_99_5'])-stats['mean'])/stats['std']
    out=t.zeros(shape,dtype=t.uint8)
    scores=t.zeros(shape)
    patch=tuple(cfg['patch_size'])
    grids=t.meshgrid(*[t.linspace(-1,1,n) for n in patch],indexing='ij')
    window=t.exp(-4*sum(g*g for g in grids))
    import itertools
    starts=[np.linspace(0,n-p,1+int(np.ceil((n-p)/(.81*p)))).round().astype(int) for n,p in zip(shape,patch)]
    print(task,shape,starts,flush=True)
    with t.inference_mode():
        for pos in itertools.product(*starts):
            roi=tuple(slice(a,a+b) for a,b in zip(pos,patch))
            pred=net(volume[(0,0)+roi][None,None])[0]
            prob,label=pred.softmax(0).max(0)
            replace=prob*window>scores[roi]
            scores[roi][replace]=(prob*window)[replace]
            out[roi][replace]=t.where(prob>.60,label,0)[replace].byte()
            print(pos,int(out.max()),flush=True)
    sampled=nn.functional.interpolate(out.float()[None,None],(dz,dy,dx),mode='nearest-exact')[0,0].byte()
    result=np.zeros((469,276,260),dtype='u1')
    result[z:z+dz,y:y+dy,x:x+dx]=sampled.numpy()[:,::-1,::-1]
    np.save(folder/f'{task}.npy',result)
if __name__=='__main__':
    predict(np.load(sys.argv[1],mmap_mode='r'),pathlib.Path(sys.argv[2]),int(sys.argv[3]))
