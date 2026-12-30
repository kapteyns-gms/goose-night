from PIL import Image
import glob,os
D='../img'; os.makedirs(D,exist_ok=True); t=0
for f in glob.glob('out/*.png'):
    n=os.path.basename(f)[:-4]
    if n.endswith('_test'): continue
    try: i=Image.open(f); i.load()
    except Exception: continue
    i.save(f'{D}/{n}.webp',quality=86 if n.startswith('b_') else 90,method=6); t+=os.path.getsize(f'{D}/{n}.webp')
print(len(os.listdir(D)),t//1024,'KB')
