from PIL import Image
import numpy as np
from pathlib import Path
def ayir(n,kirp,ad,w):
    img=Image.open(f'uretim/{n:03d}/0.png').convert('RGB')
    z=np.asarray(img.crop(tuple(round(v*s) for v,s in zip(kirp,(*img.size,*img.size)))),dtype=np.float32)/255
    q=np.max(z[:,:,[0,2]],axis=2)
    a=np.clip(1-(z[:,:,1]-q-.03)*1.2,0,1)
    z[:,:,1]=np.minimum(z[:,:,1],q+.01)
    z[:,:,:2]=np.minimum(z[:,:,:2]/np.maximum(.05,a[:,:,None]),1)
    z=np.concatenate((z,a[:,:,None]),axis=2)
    im=Image.fromarray((z*255).astype('uint8'))
    im=im.resize((w,round(w*im.height/im.width)),Image.Resampling.LANCZOS)
    im.save('gelistir/varlik/'+ad+'.webp',quality=95,method=6)
if __name__=='__main__':ayir(12,(.055,.12,.943,.879),'firtina',1120)
