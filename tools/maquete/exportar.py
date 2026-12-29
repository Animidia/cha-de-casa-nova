"""Clareia as renderizações e grava os WebP usados pelo site. Uso: python exportar.py PASTA_DOS_PNG"""
import glob,os,sys
from PIL import Image
R=sys.argv[1]; O=os.path.join(os.path.dirname(__file__),'../../public/img')
os.makedirs(O+'/presentes',exist_ok=True)
def claro(im,g): return im.convert('RGB').point([round(255*min(1,(v/255)**(1/g)*1.03)) for v in range(256)]*3)
for f in glob.glob(R+'/*.png'):
    n=os.path.basename(f)[:-4]; claro(Image.open(f),1.28 if n!='sala-pronta' and n!='sala-pronta-m' else 1.18).save(f'{O}/{n}.webp',quality=82,method=6)
for f in glob.glob(R+'/p/*.png'): claro(Image.open(f),1.12).save(f'{O}/presentes/{os.path.basename(f)[:-4]}.webp',quality=80,method=6)
im=Image.open(O+'/sala-pronta.webp'); w,h=im.size; t=int(w*630/1200); im.crop((0,h-t,w,h)).resize((1200,630),Image.LANCZOS).save(O+'/convite.jpg',quality=84)
