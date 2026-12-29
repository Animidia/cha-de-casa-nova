"""A casa em corte: 6 ambientes e todos os presentes. Uso: python lar.py PASTA gesso|salvia|ids LARGURA SPP"""
import sys,os,math,random,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit, presentes as P
out,kind,W,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); os.makedirs(out,exist_ok=True)
reset(); pi=math.pi; R=random.Random(2)
for k,c in P.PAL['salvia' if kind=='salvia' else 'gesso'].items(): mat(k,c,.78,.1,45)
mat('w','#e6dcc9',.95,.14,10); mat('w2','#ddd1bc',.95,.14,10); mat('cut','#f3ecdf',.9); mat('m','#e3d7c0',.85,.1,30); mat('wood','#c9ad84',.55,.12,14); mat('wood2','#d3ba93',.55,.12,14); mat('tile','#e2d8c5',.5); mat('metal','#c2b79f',.4)
mat('leaf','#7f8c6a',.7); mat('stem','#8a7a5c',.8); mat('linen','#e8dfcd',.95,.4,160); mat('rug','#dccfb8',.95,.4,160); mat('glow','#ffe2b0',.5,emit=5); mat('sage','#a4b29a',.95,.3,120); mat('water','#dfe3d8',.2)
IDS=[]
def put(slug,x,y,z,s,rz=0,fn=None,ex=(0,0,0)):
    before=set(bpy.data.objects); (fn or P.IT[slug])(); new=[o for o in bpy.data.objects if o not in before]
    e=group([o for o in new],(x,y,z),(ex[0],ex[1],rz),s)
    if slug not in IDS: IDS.append(slug)
    for o in new: o['id']=IDS.index(slug)+1
    return e
D=3.0; T=.14; H=2.75; Z0=0; Z1=H+.2
CO={'sala':(-6.1,-1.65,Z0),'jantar':(-1.5,1.35,Z0),'cozinha':(1.5,6.1,Z0),'quarto':(-6.1,-1.35,Z1),'banheiro':(-1.2,1.35,Z1),'lavanderia':(1.5,6.1,Z1)}
X0,X1=-6.25,6.25; yb=D
# estrutura: y=0 é o plano do corte, o fundo fica em y=3
box(X1-X0+.5,D+.7,.22,(0,D/2+.05,-.24),'cut',.03); box(X1-X0,D+T,.03,(0,D/2+T/2,-.03),'m',.004)
for z in(0,): pass
box(X1-X0+.05,D+T+.03,.2,(0,D/2+T/2-.015,H),'cut',.01); box(X1-X0+.05,D+T+.03,.16,(0,D/2+T/2-.015,Z1+H),'cut',.01)
for x in(X0+T/2,X1-T/2): box(T,D+T,Z1+H+.05,(x,D/2+T/2,0),'cut',.01)
box(T,D,H,((-1.65-1.5)/2,D/2,0),'cut',.01); box(T,D,H,(1.425,D/2,0),'cut',.01); box(T,D,H,((-1.35-1.2)/2,D/2,Z1),'cut',.01); box(T,D,H,(1.425,D/2,Z1),'cut',.01)
def wall(x0,x1,z0,h,holes,mt):
    """Parede de fundo com janelas (x, z, largura, altura)."""
    xs=sorted({x0,x1,*[a for q in holes for a in(q[0]-q[2]/2,q[0]+q[2]/2)]}); 
    for a,b in zip(xs,xs[1:]):
        q=[k for k in holes if k[0]-k[2]/2<=a+1e-6 and k[0]+k[2]/2>=b-1e-6]
        if not q: box(b-a,T,h,((a+b)/2,yb+T/2,z0),mt,.0005)
        else:
            q=q[0]; box(b-a,T,q[1],((a+b)/2,yb+T/2,z0),mt,.0005); box(b-a,T,h-q[1]-q[3],((a+b)/2,yb+T/2,z0+q[1]+q[3]),mt,.0005)
    for x,z,w,k in holes:
        for s in(-1,1): box(.05,.12,k+.02,(x+s*(w/2-.02),yb+.05,z0+z-.01),'cut',.006)
        for zz in(0,k-.05,k*.62): box(w-.03,.1,.05,(x,yb+.05,z0+z+zz),'cut',.006)
        box(.035,.07,k-.03,(x,yb+.05,z0+z+.015),'cut',.005)
wall(-6.2,-1.55,0,H,[(-3.0,.95,1.3,1.35)],'w'); wall(-1.6,1.45,0,H,[],'w2'); wall(1.4,6.2,0,H,[(3.35,1.32,1.1,.95)],'w')
wall(-6.2,-1.25,Z1,H,[(-5.32,1.15,.86,1.2)],'w2'); wall(-1.3,1.45,Z1,H,[(.75,1.5,.7,.7)],'w'); wall(1.4,6.2,Z1,H,[(4.9,1.15,1.2,1.1)],'w2')
def planks(x0,x1,z):
    x=x0
    while x<x1-.01:
        w=min(.17,x1-x); y=-R.uniform(0,1.2)
        while y<D:
            L=R.uniform(.9,1.7); a,b=max(0,y),min(D,y+L-.004)
            if b-a>.02: box(w-.004,b-a,.02,(x+w/2,(a+b)/2,z),R.choice(['wood','wood2']),.0015)
            y+=L
        x+=w
def tiles(x0,x1,z,n=.45):
    for i in range(int((x1-x0)/n)+1):
        for j in range(int(D/n)+1):
            a,b=x0+i*n,min(x1,x0+(i+1)*n); c,d=j*n,min(D,(j+1)*n)
            if b-a>.03 and d-c>.03: box(b-a-.008,d-c-.008,.02,((a+b)/2,(c+d)/2,z),'tile',.003)
planks(-6.1,-1.65,0); planks(-1.5,1.35,0); tiles(1.5,6.1,0); planks(-6.1,-1.35,Z1); tiles(-1.2,1.35,Z1,.3); tiles(1.5,6.1,Z1)
# telhado de duas águas, com sótão vazio e pequeno óculo
zr=Z1+H+.15; hr=1.55; ang=math.atan2(hr,6.6); th=.17
k_=lambda x:zr-.04+(hr+.04)*(1-abs(x)/6.78)+.09; v=[(-6.3,yb-.02,zr-.1),(6.3,yb-.02,zr-.1),(6.3,yb-.02,k_(6.3)),(0,yb-.02,k_(0)),(-6.3,yb-.02,k_(6.3))]; mesh(v+[(x,yb+T,z) for x,_,z in v],[(0,1,2,3,4),(9,8,7,6,5)]+[(i,i+5,(i+1)%5+5,(i+1)%5) for i in range(5)],'w',smooth=False)
prof=[(-6.78,zr-.04),(0,zr+hr),(6.78,zr-.04),(6.78,zr-.04+th),(0,zr+hr+th+.01),(-6.78,zr-.04+th)]; n=6
mesh([(x,-.28,z) for x,z in prof]+[(x,D+.3,z) for x,z in prof],[(0,1,4,5),(1,2,3,4),(11,10,7,6),(10,9,8,7)]+[(i,i+6,(i+1)%6+6,(i+1)%6) for i in range(6)],'cut',smooth=False)
box(.56,.56,.95,(3.7,1.9,zr+hr*(1-3.7/6.78)+.02),'cut',.02)
def plant(x,y,z,h,n,s=1,pot='m'):
    b=set(bpy.data.objects); 
    for k in range(n): branch(h*(1-.07*k),(.38*h*math.cos(k*2.2),.3*h*math.sin(k*2.2)),k+int(x*7),base=(x,y,z+.2*s),L=.17*h+.05,n=20,r=.007*s,mt='leaf')
    lathe([(.12*s,0),(.15*s,.02*s),(.18*s,.27*s),(.168*s,.28*s),(.001,.24*s)],(x,y,z),pot)
def frame(x,z,w,h): box(w,.03,h,(x,yb-.02,z),'wood',.005); box(w-.05,.01,h-.05,(x,yb-.038,z+.025),'cut',.002)
def lamp(x,y,ztop,l,r=.24): tube([(x,y,ztop),(x,y,ztop-l)],.007,'metal',smooth=False); lathe([(.03,.17),(.05,.165),(r*.6,.12),(r,0),(r*.97,0),(r*.55,.105),(.001,.13)],(x,y,ztop-l-.14),'m'); lathe([(.001,0),(.045,.02),(.05,.06),(.001,.1)],(x,y,ztop-l-.13),'glow')
# —— SALA ——
box(1.95,.42,.42,(-4.95,2.72,.08),'wood',.02); [box(.05,.36,.1,(-4.95+s*.88,2.72,0),'metal',.008) for s in(-1,1)]; [box(.62,.012,.34,(-4.95+k*.64,2.505,.12),'wood2',.008) for k in(-1,0,1)]
put('televisao',-5.05,2.72,.52,.92)
sx,sy=-3.02,1.95; box(1.75,.8,.24,(sx,sy,.1),'linen',.06); box(1.75,.22,.42,(sx,sy+.33,.3),'linen',.09)
for s in(-1,1): box(.2,.8,.28,(sx+s*.84,sy,.3),'linen',.08); box(.72,.6,.15,(sx+s*.37,sy-.07,.33),'linen',.06)
put('almofadas',-3.1,1.86,.48,.56,0)
put('tapete',-3.55,.95,.02,1.0,pi/2-.0)
put('ventilador',-5.72,1.55,.02,.92,.35)
box(.95,.34,.05,(-2.2,.62,.62),'wood',.012); [box(.045,.3,.62,(-2.2+s*.42,.62,0),'wood',.01) for s in(-1,1)]; box(.85,.28,.03,(-2.2,.62,.22),'wood2',.008)
lamp(-3.9,1.5,H,.55,.28); plant(-1.98,2.62,.02,1.25,5,1.15)
# porquinho sobre o aparador
def pig(sage='c'):
    lathe([(.001,-.34),(.12,-.33),(.24,-.26),(.32,-.13),(.345,0),(.33,.14),(.26,.27),(.16,.35),(.001,.375)],(0,0,.4),'a',(0,pi/2,0))
    lathe([(.001,0),(.1,.0),(.115,.02),(.115,.09),(.1,.11),(.001,.11)],(-.32,0,.41),'a',(0,-pi/2,0)); [cyl(.02,.012,(-.424,s*.045,.41),'c',(0,-pi/2,0),b=.004) for s in(-1,1)]
    for x in(-.17,.18):
        for y in(-.15,.15): lathe([(.055,0),(.062,.01),(.075,.17),(.001,.2)],(x,y,0),'a')
    for y in(-1,1): o=mesh([(-.0,0,0),(.13,0,.02),(.045,0,.15),(0,.035*y,0),(.13,.035*y,.02),(.045,.03*y,.14)],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],'a',loc=(-.27,y*.15,.63),rot=(y*.35,-.25,0),bevel=.02)
    for y in(-1,1): lathe([(.001,0),(.02,.004),(.02,.014),(.001,.018)],(-.285,y*.155,.505),'c',(0,-pi/2,y*-.5))
    tube([(.35,0,.46),(.41,.02,.5),(.42,.05,.45),(.38,.04,.43),(.41,.0,.52)],.014,'a'); box(.2,.035,.03,(.02,0,.725),'c',.008)
if __name__=='__main__':
    put('porquinho',-2.12,.6,.67,.52,.0,pig)
    # —— JANTAR ——
    tx,ty=-.08,1.3; cyl(.88,.04,(tx,ty,.7),'wood',b=.018); lathe([(.3,0),(.31,.02),(.1,.1),(.07,.3),(.07,.5),(.16,.7),(.001,.7)],(tx,ty,.0),'m')
    def chair(x,y,rz):
        g=[]
        for k in(-.17,.17): g+=[tube([(k,-.17,0),(k,-.16,.43)],.016,'wood',smooth=False),tube([(k,.17,0),(k,.18,.43),(k*1.05,.23,.78)],.016,'wood')]
        g.append(tube([(-.2,.17,.7),(0,.27,.78),(.2,.17,.7)],.025,'wood')); g.append(box(.4,.4,.045,(0,0,.42),'linen',.02)); group(g,(x,y,.02),(0,0,rz))
    chair(-1.16,1.6,pi/2+.2); chair(1.02,1.55,-pi/2-.2)
    put('pratos',-.52,1.3,.74,.42); put('talheres',-.04,.86,.745,.4); put('jarra',.12,1.62,.74,.44,.3); put('copos',.47,1.18,.74,.4)
    box(1.7,.36,.8,(-.05,2.78,.02),'wood',.015); [box(.52,.012,.66,(-.05+k*.555,2.595,.09),'wood2',.008) for k in(-1,0,1)]
    put('xicaras',-.52,2.72,.82,.58); put('garrafa-termica',.02,2.76,.82,.52,-.3); put('chaleira',.55,2.74,.82,.55,.0)
    lamp(tx,ty,H,.78,.3); frame(-.5,1.65,.42,.56); frame(.1,1.72,.5,.4)
    # —— COZINHA ——
    box(4.3,.62,.86,(3.85,2.66,.02),'m',.012); box(4.34,.66,.045,(3.85,2.65,.88),'wood',.01)
    for k in range(7): box(.585,.014,.72,(1.99+k*.62,2.345,.1),'w',.01); box(.2,.02,.02,(1.99+k*.62,2.33,.74),'metal',.006)
    box(.62,.02,.62,(4.47,2.335,.14),'tile',.012); box(.44,.015,.3,(4.47,2.32,.24),'metal',.012); tube([(4.25,2.31,.67),(4.25,2.27,.67),(4.69,2.27,.67),(4.69,2.31,.67)],.012,'metal',smooth=False)
    box(.62,.5,.02,(4.47,2.62,.925),'metal',.006)
    zc=.927
    put('escorredor',2.62,2.62,zc,.42,.0); put('airfryer',5.72,2.66,zc,.5,-.25); put('sanduicheira',5.18,2.6,zc,.3,-.1)
    put('cuscuzeira',4.31,2.66,zc+.018,.34,.2); put('panela-de-pressao',4.68,2.56,zc+.018,.28,.5)
    put('panela',4.5,1.1,.91,.4,.15); put('liquidificador',3.76,2.64,zc,.42,.0)
    box(.5,.38,.02,(3.2,2.62,zc),'metal',.01); tube([(3.2,2.85,zc),(3.2,2.85,1.22),(3.2,2.72,1.25),(3.2,2.68,1.16)],.014,'metal')
    # ilha
    box(1.75,.66,.84,(4.55,1.12,.02),'m',.015); box(1.86,.76,.05,(4.55,1.12,.86),'wood',.014); [box(.56,.012,.7,(4.55+k*.58,.785,.1),'w',.01) for k in(-1,0,1)]
    put('potes',3.96,1.12,.91,.42); put('tabua',4.95,1.12,.91,.42,.0); put('utensilios',5.3,1.05,.91,.38); 
    # prateleira e trilho
    box(1.5,.26,.04,(5.42,2.86,1.66),'wood',.008); put('micro-ondas',5.3,2.8,1.7,.5)
    put('conchas',4.42,2.9,1.26,.56); put('espatulas',2.12,2.88,1.3,.56)
    plant(5.9,2.84,1.7,.4,4,.5)
    put('bebedouro',1.98,1.25,.02,.72,.3); box(.0301,.03,.03,(6.0,.3,.01),'tile',.001)
    lamp(4.1,1.12,H,.62,.2); lamp(5.0,1.12,H,.62,.2)
    # —— QUARTO ——
    z=Z1
    put('roupa-de-cama',-4.05,1.72,z+.02,1.06)
    for s in(-1,1): box(.46,.4,.42,(-4.05+s*1.22,2.68,z+.02),'wood',.015); box(.38,.012,.15,(-4.05+s*1.22,2.475,z+.2),'wood2',.008)
    lathe([(.07,0),(.08,.01),(.02,.03),(.015,.2),(.001,.2)],(-5.27,2.68,z+.44),'metal'); lathe([(.14,0),(.1,.18),(.001,.18)],(-5.27,2.68,z+.6),'glow'); plant(-2.83,2.68,z+.44,.36,3,.5)
    put('lencol',-3.85,.42,z+.36,.44,-.1); put('fronha',-4.5,.42,z+.36,.44,.1); box(1.45,.4,.06,(-4.16,.42,z+.3),'linen',.025); [box(.05,.34,.3,(-4.16+s*.62,.42,z),'wood',.008) for s in(-1,1)]
    put('travesseiro',-5.5,.95,z+.36,.52,.2); box(.72,.68,.24,(-5.48,1.0,z+.14),'linen',.09); [cyl(.02,.14,(-5.48+s*.27,1.0+k*.25,z),'wood') for s in(-1,1) for k in(-1,1)]
    P_=put('cabides',-2.05,1.95,z+.62,.78,pi/2-.45)
    for s in(-1,1): 
        dx,dy=.56*math.cos(-.45),.56*math.sin(-.45); tube([(-2.05+s*dx,1.95+s*dy,z+.02),(-2.05+s*dx,1.95+s*dy,z+1.6)],.018,'wood',smooth=False)
    frame(-4.35,z+1.55,.5,.66); frame(-3.72,z+1.6,.42,.54); box(2.3,1.0,.015,(-4.05,.6,z+.02),'rug',.004)
    # —— BANHEIRO ——
    box(1.0,.46,.12,(-.62,2.74,z+.68),'wood',.012); lathe([(.12,0),(.2,.03),(.24,.13),(.225,.13),(.18,.045),(.001,.035)],(-.62,2.72,z+.8),'cut'); tube([(-.62,2.94,z+.8),(-.62,2.94,z+1.06),(-.62,2.8,z+1.08)],.013,'metal')
    cyl(.4,.02,(-.62,2.97,z+1.62),'water',(pi/2,0,0),b=.005); ring(.4,.014,(-.62,2.955,z+1.62),'wood',(pi/2,0,0),24)
    lathe([(.14,0),(.15,.02),(.13,.2),(.2,.38),(.21,.42),(.001,.42)],(.62,2.42,z+.02),'cut'); box(.42,.2,.4,(.62,2.82,z+.4),'cut',.03); lathe([(.215,0),(.22,.02),(.001,.04)],(.62,2.42,z+.44),'cut')
    put('escova-sanitaria',1.1,2.2,z+.02,.52); put('lixeira',.02,1.75,z+.02,.46,.2)
    box(.9,.55,.025,(-.55,1.4,z+.02),'sage',.008); [box(.4-.02*k,.24,.07,(-.85,2.74,z+.3+.075*k),'linen',.03) for k in range(3)]; box(.9,.4,.03,(-.62,2.76,z+.27),'wood',.008)
    lamp(.1,1.4,z+H,.3,.18)
    # —— LAVANDERIA ——
    box(.68,.62,.86,(2.0,2.66,z+.02),'cut',.03); cyl(.22,.03,(2.0,2.345,z+.46),'metal',(pi/2,0,0)); cyl(.17,.04,(2.0,2.34,z+.46),'water',(pi/2,0,0)); [cyl(.025,.02,(1.8+k*.08,2.35,z+.78),'metal',(pi/2,0,0)) for k in range(3)]
    box(1.44,.62,.86,(3.05,2.66,z+.02),'m',.012); box(2.1,.66,.045,(2.72,2.65,z+.88),'wood',.01); [box(.62,.012,.68,(3.05+s*.33,2.345,z+.1),'w',.01) for s in(-1,1)]
    put('pregadores',2.75,2.6,z+.927,.36,.0); put('pano-de-prato',3.35,2.9,z+1.28,.6)
    box(1.05,.26,.04,(2.15,2.86,z+1.62),'wood',.008); [lathe([(.07,0),(.08,.01),(.08,.2),(.04,.24),(.04,.28),(.001,.28)],(1.85+k*.24,2.84,z+1.66),'linen') for k in range(3)]
    put('varal',5.15,1.5,z+.02,.86,.2)
    put('vassoura',3.98,2.75,z+.02,.86,.0); put('rodo',4.38,2.72,z+.02,.86,0); put('balde',2.0,1.2,z+.02,.54)
    # tábua de passar
    bx,by=2.95,1.0; o=poly([(-.62,-.17),(.35,-.17),(.62,-.07),(.68,0),(.62,.07),(.35,.17),(-.62,.17)],.04,(bx,by,z+.8),'linen',(0,0,0),.012); tube([(bx-.4,by,z+.02),(bx+.35,by,z+.8)],.016,'metal',smooth=False); tube([(bx+.4,by,z+.02),(bx-.35,by,z+.8)],.016,'metal',smooth=False)
    put('ferro',bx-.12,by,z+.84,.42,.25)
    # jardim
    plant(-6.62,.5,-.24,1.0,6,1.2); plant(6.66,.6,-.24,.8,5,1.0); plant(6.6,1.5,-.24,1.3,6,1.2)
    # luz
    light('SUN',(-8,-12,8.5),(0,1.2,2.6),4.6,'#ffe9ca',ang=.03); light('AREA',(5,-11,6),(0,1,2.8),430,'#fff4e4',7); light('AREA',(-9,-9,3),(0,1,2.4),200,'#fff1dd',6)
    for n,(x0,x1,z0) in CO.items(): light('AREA',((x0+x1)/2,1.1,z0+H-.05),((x0+x1)/2,1.3,z0),26 if n not in('banheiro','jantar') else 18,'#ffedd2',1.3)
    world('#f6eee0',.62)
    f=mesh([(-30,-14,-.245),(30,-14,-.245),(30,2.9,-.245),(-30,2.9,-.245)],[(0,1,2,3)],'cut'); f.is_shadow_catcher=True
    AS=1.66; cam=camera((0,-24,6.1),(0,1.4,3.62),60); sc=bpy.context.scene; sc.camera=cam
    cam.data.sensor_fit='HORIZONTAL'; cam.data.sensor_width=36; cam.data.lens=36*25.5/14.9
    Hh=int(W/AS); sc.render.film_transparent=True
    cycles(W,Hh,SPP,f'{out}/lar-{kind}.png',.22); sc.render.image_settings.color_mode='RGBA'
    if kind=='ids':
        f.hide_render=True; n=len(IDS); em={}
        def flat(i):
            if i not in em:
                m=bpy.data.materials.new(f'id{i}'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); o=t.nodes.new('ShaderNodeOutputMaterial'); e.inputs[0].default_value=((i*4)/255,)*3+(1,); t.links.new(e.outputs[0],o.inputs[0]); em[i]=m
            return em[i]
        for o in sc.objects:
            if o.type in('MESH','CURVE'): o.data.materials.clear(); o.data.materials.append(flat(o.get('id',0)))
        sc.view_settings.view_transform='Raw'; sc.view_settings.exposure=0; sc.cycles.samples=1; sc.cycles.use_denoising=False; sc.cycles.pixel_filter_type='BOX'; sc.cycles.filter_width=.01; sc.cycles.max_bounces=0
        # limites dos ambientes na imagem
        from bpy_extras.object_utils import world_to_camera_view as wc
        bpy.context.view_layer.update(); rooms={}
        for k,(x0,x1,z0) in CO.items():
            a=wc(sc,cam,Vector((x0-.12,0,z0-.12))); b=wc(sc,cam,Vector((x1+.12,0,z0+H+.12))); rooms[k]=[a.x,1-b.y,b.x,1-a.y]
        json.dump({'ids':IDS,'rooms':rooms,'w':W,'h':Hh},open(f'{out}/lar.json','w'))
    bpy.ops.render.render(write_still=True)
