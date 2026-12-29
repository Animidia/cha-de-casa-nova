"""Recorta a casa renderizada em ambientes e peças. Uso: python recortar.py PASTA_LAR PASTA_PORQUINHO"""
import json,os,sys
import numpy as np
from PIL import Image,ImageFilter
L,PG=sys.argv[1],sys.argv[2]; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); O=R+'/public/img'; os.makedirs(O+'/casa',exist_ok=True)
J=json.load(open(L+'/lar.json')); W,H=J['w'],J['h']
def abre(f,g=1.12):
    i=Image.open(f).convert('RGBA'); r,gg,b,a=i.split(); lut=[round(255*min(1,(v/255)**(1/g)*1.03)) for v in range(256)]
    return Image.merge('RGBA',(r.point(lut),gg.point(lut),b.point(lut),a))
G,S=abre(L+'/lar-gesso.png'),abre(L+'/lar-salvia.png'); ids=np.rint(np.asarray(Image.open(L+'/lar-ids.png').convert('RGB'))[:,:,0]/4).astype(int)
# a sombra no chão some antes da borda da imagem
a=np.asarray(G.split()[3]).astype(float); x=np.arange(W)/W; f=np.clip(np.minimum(x,1-x)/.035,0,1); a*=np.where(a>250,1,f[None,:]); 
y=np.arange(H)/H; a*=np.where(a>250,1,np.clip((1-y)/.03,0,1)[:,None]); a[a<3]=0; G.putalpha(Image.fromarray(a.astype('uint8')))
G.resize((1600,round(1600*H/W)),Image.LANCZOS).save(O+'/casa.webp',quality=86,alpha_quality=90,method=6)
D={'proporcao':round(W/H,4),'ambientes':{},'pecas':{}}
for k,(x0,y0,x1,y1) in J['rooms'].items():
    if x1>.9: x1-=.0055   # não deixa o jardim aparecer na borda
    if x0<.1: x0+=.0055
    q=[round(v*d) for v,d in((x0,W),(y0,H),(x1,W),(y1,H))]; i=G.crop(q); b=Image.new('RGBA',i.size,'#F2EBDD'); b.alpha_composite(i); b.convert('RGB').save(f'{O}/casa/sala-{k}.webp',quality=86,method=6)
    D['ambientes'][k]=[round(q[0]/W,5),round(q[1]/H,5),round(q[2]/W,5),round(q[3]/H,5)]
for n,s in enumerate(J['ids'],1):
    m=ids==n; ys,xs=np.where(m)
    if len(ys)<40: print('POUCO VISÍVEL',s,len(ys)); continue
    p=5; x0,x1,y0,y1=max(0,xs.min()-p),min(W,xs.max()+p+1),max(0,ys.min()-p),min(H,ys.max()+p+1)
    M=Image.fromarray((m*255).astype('uint8')).crop((x0,y0,x1,y1)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.1)); c=S.crop((x0,y0,x1,y1)); c.putalpha(M)
    if s!='porquinho': c.save(f'{O}/casa/{s}.webp',quality=84,alpha_quality=85,method=6)
    cx,cy=xs.mean()/W,ys.mean()/H; am=next(k for k,(a,b,e,g) in D['ambientes'].items() if a<=cx<=e and b<=cy<=g)
    j=np.argmin((xs-xs.mean())**2+(ys-ys.mean())**2); pt=[round(float((xs[j]-x0)/(x1-x0)),3),round(float((ys[j]-y0)/(y1-y0)),3)]   # ponto sempre sobre a peça visível
    D['pecas'][s]={'ambiente':am,'ponto':pt,'caixa':[round(float(v),5) for v in(x0/W,y0/H,x1/W,y1/H)]}; print(s,am,len(ys))
json.dump(D,open(R+'/src/config/maquete.json','w'),ensure_ascii=False,indent=1)
def porco(i,n):
    if n=='moeda': return i
    i=i.crop((110,190,880,800)); a=np.asarray(i.split()[3]).astype(float); h,w=a.shape; x,y=np.arange(w)/w,np.arange(h)/h
    b=a*np.clip(np.minimum(x/.06,(1-x)/.2),0,1)[None,:]*np.clip((1-y)/.08,0,1)[:,None]; i.putalpha(Image.fromarray(np.where(a>250,a,b).astype('uint8'))); return i
for n in('porquinho-gesso','porquinho-salvia','moeda'): porco(abre(f'{PG}/{n}.png'),n).save(f'{O}/{n}.webp',quality=86,alpha_quality=90,method=6)
# prévia do link no WhatsApp
o=Image.new('RGBA',(1200,630),'#F2EBDD'); w=960; i=G.resize((w,round(w*H/W)),Image.LANCZOS); o.alpha_composite(i,(120,630-i.height-10)); o.convert('RGB').save(O+'/convite.jpg',quality=86)
