import sys, glob
from PIL import Image, ImageDraw
name=sys.argv[1]; k=int(sys.argv[2]) if len(sys.argv)>2 else 12
fs=sorted(glob.glob(f'work/frames/{name}/*.jpg')); idx=[round(i*(len(fs)-1)/(k-1)) for i in range(k)]
cols=4; rows=(k+cols-1)//cols; o=Image.new('RGB',(cols*480,rows*270))
for j,i in enumerate(idx):
    im=Image.open(fs[i]).resize((480,270)); ImageDraw.Draw(im).text((6,4),f'{i/30:.1f}s',fill='red'); o.paste(im,((j%cols)*480,(j//cols)*270))
o.save(f'work/test/sheet_{name}.jpg',quality=82); print(len(fs),'frames')
