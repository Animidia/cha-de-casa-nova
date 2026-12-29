"""A casa: a mesma sala vazia (gesso) e depois pronta (com cor). Uso: python casa.py SAIDA.png vazia|pronta|porta W H SPP"""
import sys,os,math,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
out,kind,W,H,SPP=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); full=kind=='pronta'; tall=H>W
reset(); R=random.Random(3); pi=math.pi
mat('wall','#efe8db' if not full else '#ebe3d3',.95,.18,9); mat('a','#f1ebdf',.8,.1,30); mat('b','#d9ccb4',.8,.1,30); mat('c','#b7aa90',.8)
mat('leaf','#7d8765' if full else '#a3a98c',.7); mat('stem','#8a7a5c',.8); mat('olive','#858b70',.9,.25,120); mat('deep','#354638',.85,.15,60); mat('linen','#e6dcc6',.95,.4,160); mat('sage','#b8b79c',.95,.3,120)
mat('glow','#ffdca8',.5,emit=9 if full else 1.2)
for i in range(6):
    t=i/5; c=(int(196+18*t),int(168+20*t),int(128+22*t)); mat(f'w{i}','#%02x%02x%02x'%c,.55,.12,14)
mat('wood','#b89468' if full else '#d2b991',.55,.12,14)
HT=11; BY=3.0
# parede do fundo com vão em arco
def arch(cx,w,h,n=28): r=w/2; return [(cx-r,0),(cx-r,h-r)]+[(cx-r*math.cos(pi*i/n),h-r+r*math.sin(pi*i/n)) for i in range(1,n)]+[(cx+r,h-r),(cx+r,0)]
def archwall(x0,x1,cx,w,h,y,th,ht,mt='wall'):
    A=arch(cx,w,h); T=[(x0,0),(x0,h-w/2)]+[(x0+(x1-x0)*i/28,ht) for i in range(1,28)]+[(x1,h-w/2),(x1,0)]
    n=len(A); v=[(x,y,z) for x,z in A]+[(x,y,z) for x,z in T]+[(x,y+th,z) for x,z in A]+[(x,y+th,z) for x,z in T]; f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,3*n+i,3*n+i+1,2*n+i+1),(i,2*n+i,2*n+i+1,i+1)]
    m=mesh(v,f,mt,smooth=False); return m
CX,AW,AH=1.55,1.5,2.75
archwall(-7,7,CX,AW,AH,BY,.34,HT)
# piso
x=-7
while x<7:
    y=-7+R.uniform(-1.5,0)
    while y<8:
        L=R.uniform(1.3,2.3); box(.172,L-.004,.03,(x,y+L/2,-.03),f'w{R.randrange(6)}',.0025); y+=L
    x+=.176
# rodapé
for a,b in((-7,CX-AW/2),(CX+AW/2,7)): box(b-a,.022,.11,((a+b)/2,BY-.011,0),'wall',.004)
# sala ao fundo
box(14,.2,HT,(0,7.2,0),'wall',.001); box(.2,4.2,HT,(4.4,5.2,0),'wall',.001); box(.2,4.2,HT,(-1.8,5.2,0),'wall',.001); box(14,5,.1,(0,5.6,3.6),'wall',.001)
light('AREA',(-.9,5.6,2.6),(1.8,5.6,.8),150 if full else 170,'#ffe6c0' if full else '#fff2de',1.4)
lathe([(.2,0),(.3,.05),(.36,.35),(.28,.62),(.17,.72),(.2,.8),(.18,.8),(.15,.72),(.001,.6)],(1.95,6.1,0),'b'); [branch(1.7,(.55*math.cos(k),.5*math.sin(k)),k,base=(1.95,6.1,.62),L=.24,n=26,r=.012) for k in range(1,7)]
def pend(x,y,z,s=1):
    tube([(x,y,z+.3*s),(x,y,HT+1)],.006,'c',smooth=False); lathe([(.05,.3),(.07,.3),(.2,.24),(.36,.09),(.42,0),(.41,-.004),(.35,.08),(.19,.225),(.001,.27)],(x,y,z),'b' if not full else 'olive'); lathe([(.001,0),(.05,.02),(.07,.07),(.05,.12),(.001,.14)],(x,y,z+.05),'glow')
def vase(x,y,z,s,mt='a',seeds=(1,2,3),h=.9,n=16):
    o=[lathe([(.1,0),(.12,.01),(.17,.13),(.165,.24),(.09,.36),(.065,.42),(.075,.47),(.065,.47),(.055,.42),(.001,.3)],(0,0,0),mt)]; group(o,(x,y,z),(0,0,0),s)
    for k in seeds: branch(h*s*(1-.09*k),(.42*s*math.cos(k*2.1),.36*s*math.sin(k*2.1)),k,base=(x,y,z+.36*s),L=.15*s,n=n,r=.006*s)
def table(x,y):
    cyl(.72,.045,(x,y,.72),'wood',b=.02); lathe([(.3,0),(.31,.02),(.29,.05),(.12,.12),(.085,.3),(.085,.55),(.16,.72),(.001,.72)],(x,y,0),'a' if not full else 'wood')
def chair(x,y,rz,mt=None):
    s='b' if not full else 'wood'; g=[]
    for a in(-.2,.2): g+=[tube([(a,-.2,0),(a*.95,-.19,.45)],.017,s,smooth=False),tube([(a,.2,0),(a,.21,.45),(a*1.08,.27,.8)],.017,s)]
    g.append(tube([(-.25,.16,.72),(-.2,.28,.79),(0,.33,.81),(.2,.28,.79),(.25,.16,.72)],.028,s)); g.append(box(.45,.45,.05,(0,0,.43),mt or 'b',.022)); group(g,(x,y,0),(0,0,rz))
if kind!='porta':
    tx,ty=.05,1.35
    table(tx,ty); vase(tx+.06,ty+.1,.765,1.05,'a' if not full else 'deep',(1,2,3,4,5)); chair(tx-.95,ty+.1,pi/2+.25,'linen' if full else None); chair(tx+.98,ty-.12,-pi/2-.1,'linen' if full else None); pend(tx,ty,2.35,1)
    if full:
        sheet(lambda u,v:(tx+(-1.75+3.5*u),ty-1.35+2.6*v,.012+.003*math.sin(u*40)*math.sin(v*33)),mt='linen',t=.014)
        for q in(.05,.08,.92,.95): box(3.36,.022,.006,(tx,ty-1.35+2.6*q,.019),'olive',.002)
        for a in(2.6,-1.35,.5): 
            px,py=tx+.47*math.cos(a),ty+.47*math.sin(a); lathe([(.08,0),(.1,.006),(.15,.02),(.149,.025),(.1,.012),(.001,.011)],(px,py,.767),'a'); lathe([(.035,0),(.055,.04),(.06,.09),(.056,.09),(.05,.04),(.001,.008)],(px,py,.785),'sage')
        # sofá, almofadas e quadros à esquerda
        sx,sy=-2.65,2.2
        box(2.2,.95,.3,(sx,sy,.12),'linen',.07); box(2.2,.26,.5,(sx,sy+.42,.36),'linen',.11)
        for s in(-1,1): box(.24,.95,.32,(sx+s*1.06,sy,.36),'linen',.1); box(.93,.72,.17,(sx+s*.47,sy-.08,.41),'linen',.07); [cyl(.025,.12,(sx+s*.95,sy+k,0),'wood') for k in(-.38,.38)]
        cushion(.52,.52,.2,(sx-.68,sy+.12,.76),'olive',(pi/2-.3,0,.15)); cushion(.46,.46,.18,(sx-.28,sy+.04,.73),'sage',(pi/2-.35,0,-.1)); cushion(.52,.52,.2,(sx+.7,sy+.12,.76),'deep',(pi/2-.3,0,-.12))
        for px,pz,w,h in((-3.1,1.5,.66,.88),(-2.28,1.62,.5,.66)):
            box(w,.03,h,(px,BY-.03,pz),'wood',.006); box(w-.06,.01,h-.06,(px,BY-.05,pz+.03),'a',.002); o=branch(h*.62,(.08,0),int(w*50),mt='olive',base=(0,0,0),L=.11,n=9,r=.003); group(o,(px-.03,BY-.075,pz+.14),(0,0,0))
        lathe([(.2,0),(.25,.03),(.3,.4),(.28,.42),(.001,.38)],(3.0,2.3,0),'b'); [branch(1.6-.1*k,(.6*math.cos(k*1.05),.5*math.sin(k*1.05)),k+9,base=(3.0,2.3,.36),L=.26,n=27,r=.012) for k in range(6)]
    else:
        box(1.5,.36,.05,(-2.9,2.6,.42),'wood',.012)
        for s in(-.6,.6): box(.05,.32,.42,(-2.9+s,2.6,0),'wood',.01)
        lathe([(.1,0),(.16,.05),(.17,.16),(.08,.27),(.09,.31),(.08,.31),(.001,.25)],(-3.25,2.6,.47),'a'); cyl(.12,.04,(-2.45,2.58,.47),'b')
else:
    # porta entreaberta
    P=arch(0,AW-.04,AH-.03); g=[poly(P,.06,(0,0,0),'a',(pi/2,0,0),.006)]
    for z,h in((.25,.85),(1.3,.0)):
        if h: g.append(box(AW-.5,.02,h,(0,-.065,z),'b',.008)); g.append(box(AW-.56,.02,h-.06,(0,-.074,z+.03),'a',.006))
    g.append(poly(arch(0,AW-.5,1.12),.02,(0,-.056,1.28),'b',(pi/2,0,0),.006)); g.append(poly(arch(0,AW-.56,1.06),.02,(0,-.064,1.31),'a',(pi/2,0,0),.005))
    g+=[cyl(.035,.03,(.62,-.06,1.12),'c',(pi/2,0,0)),lathe([(.012,0),(.012,.04),(.034,.06),(.034,.09),(.001,.1)],(.62,-.08,1.12),'c',(pi/2,0,0))]
    for o in g: o.location.x-=-(AW/2-.02)
    group(g,(CX-AW/2+.02,BY+.06,.01),(0,0,.95))
    box(1.25,.72,.03,(CX,BY-.62,0),'sage',.012); lathe([(.17,0),(.22,.03),(.27,.42),(.25,.44),(.001,.38)],(CX+1.22,BY-.42,0),'b'); [branch(1.35-.08*k,(.42*math.cos(k*1.05),.32*math.sin(k*1.05)),k+3,base=(CX+1.22,BY-.42,.38),L=.2,n=26,r=.01) for k in range(6)]
    lathe([(.11,0),(.14,.02),(.17,.26),(.16,.27),(.001,.24)],(CX-1.1,BY-.35,0),'a'); [branch(.6-.05*k,(.24*math.cos(k*1.3),.2*math.sin(k*1.3)),k+20,base=(CX-1.1,BY-.35,.22),L=.12,n=12) for k in range(5)]
# sol pela janela à esquerda, atrás da câmera
tgt=Vector((-.3,BY,1.75)) if kind!='porta' else Vector((CX-.35,BY,1.6)); d=Vector((-1.05,-1.25,.62 if full else .82)).normalized(); light('SUN',tgt+d*9,tgt,4.6 if not full else 5.2,'#ffe9c8' if not full else '#ffdcae',ang=.018)
ax=d.cross(Vector((0,0,1))).normalized(); ay=ax.cross(d); q0=tgt+d*7.5
def pl(x0,x1,y0,y1):
    o=mesh([q0+ax*x+ay*y for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))],[(0,1,2,3)],None); o.visible_camera=False; o.visible_diffuse=False; o.visible_glossy=False
w,h,B=1.75,1.5,20; pl(-B,-w,-B,B);pl(w,B,-B,B);pl(-w,w,h,B);pl(-w,w,-B,-h);pl(-.05,.05,-h,h);pl(-w*.52-.02,-w*.52+.02,-h,h);pl(w*.52-.02,w*.52+.02,-h,h)
for y in(-.5,.0,.5): pl(-w,w,y*h*1.05-.022,y*h*1.05+.022)
# folhagem fora da janela
for k in range(26):
    c=q0+ax*R.uniform(.5,2.2)+ay*R.uniform(-1.6,1.5); o=leaf(R.uniform(.5,.9),.2,'leaf',c-d*.4,(R.uniform(-1,1),R.uniform(-1,1),R.uniform(0,6))); o.visible_camera=False; o.visible_diffuse=False
world('#f1e6d2' if not full else '#efe0c6',.55 if not full else .42); light('AREA',(-3,-4.5,4.5),(0,3,1.2),260 if not full else 210,'#fff3e0' if not full else '#ffecd0',4)
if full: light('POINT',(.05,1.35,2.3),(0,0,0),26,'#ffcf94',.08)
if kind=='porta': camera((CX+.05,-5.2,1.45),(CX+.05,BY,1.45),62 if tall else 38)
elif tall: camera((.72,-4.6,1.4),(.72,BY,1.4),37,(0,.2))
else: camera((-.35,-4.9,1.45),(-.35,BY,1.45),32,(0,.045))
cycles(W,H,SPP,out,.32 if not full else .2); bpy.ops.render.render(write_still=True)
