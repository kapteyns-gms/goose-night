# last touch on the backdrops: warmer lights on the quiz stage, no half moon in the noir street
from PIL import Image, ImageFilter
import numpy as np
i=np.asarray(Image.open('out/b_quiz.png').convert('RGB')).astype(float); r,g,b=i[...,0],i[...,1],i[...,2]
m=np.clip((r-90)/80,0,1)*np.clip(((r-b)/(r+1)-.12)/.25,0,1)*np.clip((b-g*.55)/(g*.3+1),0,1)
j=i.copy(); j[...,2]=b*(1-m)+g*.42*m; j[...,1]=g*(1-.06*m); Image.fromarray(j.clip(0,255).astype('uint8')).save('out/b_quiz.png')
s=Image.open('out/b_spy.png').convert('RGB'); a=np.asarray(s).copy(); h,w=a.shape[:2]; box=a[:int(h*.16),int(w*.25):int(w*.40)]; mask=Image.fromarray(((box.max(-1)>34)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)); box[np.asarray(mask)>0]=(9,9,11); Image.fromarray(a).save('out/b_spy.png')
