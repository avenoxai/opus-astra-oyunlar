from PIL import Image
from pathlib import Path
for n,ad,w,q in ((13,'gece',2432,94),(14,'kum',1430,92),(15,'deniz',2176,92),(16,'samanyolu',2500,95)):
    im=Image.open(f'uretim/{n:03d}/0.png').convert('L' if n==14 else 'RGB')
    im=im.resize((w,round(w*im.height/im.width)),Image.Resampling.LANCZOS)
    im.save('gelistir/varlik/'+ad+'.webp',quality=q,method=6)
