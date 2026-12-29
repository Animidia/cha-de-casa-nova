"""Os presentes como peças de maquete. Uso: python presentes.py SAIDA [slug ...]"""
import sys,os,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
pi=math.pi
def vessel(r0,r1,h,t=.03,**k):
    p=[(r0*.9,0),(r0,.02)]+[(r0+(r1-r0)*i/8,.02+(h-.02)*i/8) for i in range(1,9)]+[(r1-t*.5,h+.008),(r1-t,h)]+[(r0-t+(r1-r0)*i/8,t+(h-t)*i/8) for i in range(7,-1,-1)]+[(.001,t)]
    return lathe(p,**k)
def airfryer():
    box(1.1,.8,.86,(0,0,.05),r=.09)
    for x in(-.42,.42):
        for y in(-.28,.28): cyl(.05,.06,(x,y,0),'b')
    box(.9,.04,.5,(0,-.4,.13),'b',.03); box(.76,.03,.36,(0,-.42,.2),'c',.02)
    for z in(.29,.38,.47): tube([(-.36,-.44,z),(.36,-.44,z)],.007,'a',smooth=False)
    tube([(-.34,-.4,.66),(-.34,-.5,.66),(.34,-.5,.66),(.34,-.4,.66)],.02,'a',smooth=False)
    for x in(-.3,0,.3): cyl(.055,.05,(x,-.39,.8),'b',(pi/2,0,0))
def liquidificador():
    lathe([(.3,0),(.31,.02),(.3,.1),(.22,.34),(.2,.36),(.001,.36)],sq=4); cyl(.07,.05,(0,-.265,.16),'b',(pi/2-.3,0,0))
    cyl(.17,.06,(0,0,.36),'b'); lathe([(.16,.42),(.17,.44),(.27,1.0),(.255,1.01),(.24,1.0),(.15,.46),(.001,.46)],mt='a',sq=6)
    lathe([(.26,1.0),(.27,1.02),(.26,1.06),(.12,1.07),(.1,1.14),(.001,1.14)],mt='b',sq=5)
    tube([(.24,0,.93),(.42,0,.92),(.42,0,.62),(.2,0,.58)],.03,'b')
def chaleira():
    cyl(.36,.06,(0,0,0),'b'); lathe([(.33,.07),(.36,.1),(.36,.2),(.3,.5),(.23,.68),(.22,.7),(.001,.72)])
    lathe([(.2,.7),(.17,.75),(.05,.77),(.035,.8),(.055,.85),(.03,.88),(.001,.88)],mt='b')
    tube([(-.3,0,.36),(-.42,0,.47),(-.47,0,.62),(-.56,0,.68)],.045); tube([(.2,0,.68),(.42,0,.72),(.52,0,.55),(.47,0,.3),(.36,0,.22)],.035,'b')
def sanduicheira():
    box(.95,.7,.16,(0,0,.03),r=.07); box(.78,.54,.02,(0,-.02,.185),'b',.008)
    for i in range(9): box(.03,.5,.02,(-.32+i*.08,-.02,.2),'b',.008)
    g=[box(.95,.7,.15,(0,-.35,0),r=.07),box(.78,.54,.02,(0,-.37,-.015),'b',.008)]+[box(.03,.5,.02,(-.32+i*.08,-.37,-.03),'b',.008) for i in range(9)]
    g.append(tube([(-.2,-.68,.08),(-.2,-.82,.08),(.2,-.82,.08),(.2,-.68,.08)],.03,'b',smooth=False)); group(g,(0,.36,.24),(-1.25,0,0))
    tube([(-.2,-.33,.1),(-.2,-.46,.1),(.2,-.46,.1),(.2,-.33,.1)],.03,'b',smooth=False)
def microondas():
    box(1.3,.75,.74,(0,0,.04),r=.05)
    for x in(-.5,.5): cyl(.05,.05,(x,-.25,0),'b')
    box(.94,.03,.62,(-.14,-.375,.1),'b',.03); box(.72,.03,.42,(-.18,-.39,.2),'c',.03)
    tube([(.27,-.38,.2),(.27,-.45,.2),(.27,-.45,.62),(.27,-.38,.62)],.018,smooth=False)
    box(.2,.02,.08,(.48,-.375,.6),'c',.01)
    for i in range(3):
        for j in range(3): cyl(.024,.02,(.41+i*.07,-.37,.47-j*.08),'b',(pi/2,0,0))
    cyl(.06,.05,(.48,-.37,.2),'b',(pi/2,0,0))
def bebedouro():
    box(.6,.6,1.05,(0,0,0),r=.06); box(.44,.05,.36,(0,-.29,.56),'c',.03); box(.44,.2,.03,(0,-.36,.52),'b',.012)
    for x in(-.1,.1): cyl(.03,.09,(x,-.3,.82),'b',(pi/2,0,0)); cyl(.018,.09,(x,-.37,.74),'b')
    cyl(.17,.05,(0,0,1.05),'b')
    lathe([(.1,1.08),(.11,1.14),(.26,1.24),(.28,1.28),(.28,1.36),(.265,1.38),(.28,1.4),(.28,1.52),(.265,1.54),(.28,1.56),(.28,1.68),(.25,1.74),(.001,1.75)])
def panela():
    vessel(.42,.45,.42); lathe([(.455,.42),(.46,.435),(.38,.5),(.2,.55),(.001,.56)],mt='a')
    lathe([(.05,.55),(.04,.59),(.08,.63),(.07,.66),(.001,.665)],mt='b')
    for s in(-1,1): tube([(s*.43,-.12,.32),(s*.57,-.1,.34),(s*.57,.1,.34),(s*.43,.12,.32)],.028,'b')
def pressao():
    vessel(.38,.4,.52); ring(.4,.025,(0,0,.53),'b'); lathe([(.4,.54),(.39,.58),(.3,.65),(.15,.69),(.001,.7)])
    cyl(.05,.1,(0,0,.68),'b'); cyl(.025,.07,(.17,0,.67),'b')
    box(.6,.1,.06,(.66,0,.56),'b',.025); box(.55,.09,.05,(.64,0,.47),'b',.02); box(.14,.16,.06,(-.44,0,.47),'b',.025); box(.5,.07,.03,(0,0,.68),'b',.012)
def utensilios():
    vessel(.22,.26,.5,.03); a=[]
    lathe([(.001,0),(.05,.02),(.085,.1),(.07,.2),(.02,.27),(.017,.3),(.016,.9),(.001,.91)][::-1][::-1],(.2,.02,1.17),'b',(pi,.28,0))
    g=[poly([(-.1,.0),(.1,.0),(.085,.28),(.03,.34),(-.03,.34),(-.085,.28)],.02,(0,.01,1.0),'b',(pi/2,0,0),.006),cyl(.017,.95,(0,0,.08),'b')]
    for o in g[:1]: o.rotation_euler=(-pi/2,0,0); o.location=(0,0,1.32)
    group(g,(0,0,0),(0,-.2,0))
    g=[tube([(0,0,.08),(0,0,1.12),(0,-.03,1.2)],.015,'a'),lathe([(.001,0),(.07,.02),(.105,.08),(.11,.11),(.1,.11),(.06,.035),(.001,.03)],(0,-.12,1.18),'a',(.5,0,0))]
    group(g,(0,.08,0),(-.08,.03,0))
def rrect(w,h,r,n=8,cx=0,cy=0):
    p=[]
    for sx,sy,a in((1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)):
        for i in range(n+1):
            t=(a+i/n)*pi/2; p.append((cx+sx*(w/2-r)+r*math.cos(t),cy+sy*(h/2-r)+r*math.sin(t)))
    return p
def tabua():
    p=rrect(.66,.8,.09,cy=.4); h=[(.07,.8),(.065,.98)]+[(.075*math.cos(t),1.03+.075*math.sin(t)) for t in [i*pi/8 for i in range(-1,10)]]+[(-.065,.98),(-.07,.8)]
    i=max(range(len(p)),key=lambda k:p[k][0]*-0+ (p[k][1]>.799)*(p[k][0]>0)*(1-p[k][0])); q=p[:i+1]+h+p[i+1:]
    poly(q,.05,(-.08,.1,0),'a',(pi/2-.16,0,.1),.014); ring(.028,.01,(-.1,.215,1.03),'b',(pi/2-.16,0,.1))
    poly(rrect(.46,.62,.23,cy=.31),.045,(.26,-.14,0),'b',(pi/2-.2,0,-.12),.012)
def potes():
    for x,y,r,h in((-.27,.1,.25,.78),(.27,.12,.22,.52),(.06,-.3,.19,.32)):
        vessel(r*.97,r,h,.02,loc=(x,y,0)); cyl(r*1.03,.07,(x,y,h),'b',b=.02); cyl(.035,.04,(x,y,h+.07),'b')
def plate(r,loc,mt='a',rot=(0,0,0)): return lathe([(r*.55,0),(r*.6,.012),(r*.68,.02),(r,.055),(r*.995,.066),(r*.68,.036),(r*.6,.028),(.001,.026)],loc,mt,rot)
def pratos():
    for i in range(6): plate(.5,(.0,-.12,i*.034))
    for i in range(3): plate(.33,(.02,-.12,.21+i*.032),'b')
    plate(.5,(.05,.5,.52),'a',(pi/2-.22,0,0))
def talheres():
    z=.03
    def item(k,x,mt):
        L=1.0; H=[(.022,.0),(.03,.02),(.032,.1),(.014,.55)]
        if k=='faca': r=H[:3]+[(.026,.5),(.03,.56),(.042,.62),(.042,.95),(.02,1.02)]; l=[(-.0,1.03),(-.026,.9),(-.026,.5),(-.032,.1),(-.03,.02),(-.022,0)]; q=r+l
        elif k=='colher':
            r=H+[(.075*math.sin(t),.76-.2*math.cos(t)*1.0) for t in [i*pi/12 for i in range(2,11)]]; q=r+[(0,.96)]+[(-a,b) for a,b in r[::-1]]
        else:
            r=H+[(.03,.6),(.065,.68),(.07,.98),(.05,1.0),(.045,.78),(.028,.78),(.026,1.0),(.007,1.0),(.005,.78)]; q=r+[(-a,b) for a,b in r[::-1]]
        poly(q,.02,(x,-.5,z),mt,(0,0,0),.007)
    lin=sheet(lambda u,v:(-.48+.96*u,-.68+1.36*v,.012+.006*math.sin(u*9+v*4)),mt='b',t=.014)
    for k,x in(('garfo',-.24),('faca',0),('colher',.24)): item(k,x,'a')
def cup(x,y,z,mt='a',rz=0):
    lathe([(.1,0),(.11,.01),(.17,.09),(.2,.2),(.205,.29),(.197,.295),(.19,.29),(.16,.1),(.09,.03),(.001,.025)],(x,y,z),mt)
    tube([(.19,0,.24),(.29,0,.24),(.29,0,.12),(.16,0,.08)],.017,mt,loc=(x,y,z),rot=(0,0,rz))
def xicaras():
    plate(.33,(-.2,-.1,0)); cup(-.2,-.1,.03,rz=-.6); plate(.33,(.33,.25,0),'a'); plate(.33,(.33,.25,.035)); cup(.33,.25,.065,rz=.3); cup(.33,.25,.25,rz=-.4)
def copos():
    for x,y,s in((-.26,.1,1),(.25,.16,1),(.02,-.28,.78)):
        lathe([(.16*s,0),(.17*s,.02),(.21*s,.58*s),(.203*s,.586*s),(.196*s,.58*s),(.155*s,.06),(.001,.055)],(x,y,0),'g')
        for k in range(18): a=k*2*pi/18; tube([(.169*s*math.cos(a),.169*s*math.sin(a),.03),(.186*s*math.cos(a),.186*s*math.sin(a),.26*s)],.006,'g',smooth=False,loc=(x,y,0))
def jarra():
    lathe([(.24,0),(.26,.02),(.31,.2),(.3,.42),(.2,.7),(.19,.82),(.235,.98),(.225,.985),(.175,.82),(.185,.7),(.28,.42),(.29,.2),(.001,.03)])
    poly([(-.09,0),(.09,0),(.02,.14),(-.02,.14)],.02,(-.2,0,.965),'a',(-.35,0,pi/2)); tube([(.2,0,.88),(.42,0,.86),(.46,0,.6),(.29,0,.34)],.03,'b')
    lathe([(.2,.965),(.25,.975),(.255,1.0),(.235,1.03),(.12,1.06),(.05,1.065),(.04,1.1),(.07,1.135),(.06,1.16),(.001,1.165)],mt='b')
def garrafa():
    lathe([(.24,0),(.25,.02),(.25,.12),(.24,.13),(.24,.78),(.2,.9),(.15,.95),(.001,.95)]); cyl(.252,.1,(0,0,.02),'b')
    lathe([(.15,.95),(.16,.96),(.16,1.08),(.12,1.14),(.001,1.15)],mt='b'); tube([(-.12,0,1.02),(-.24,0,1.06)],.035,'b')
    tube([(.22,0,.85),(.42,0,.86),(.44,0,.5),(.24,0,.32)],.032,'b')
def escorredor():
    w,d=.6,.36
    for z in(.06,.3): tube([(-w,-d,z),(w,-d,z),(w,d,z),(-w,d,z)],.017,'b',True,False)
    for i in range(13):
        x=-w+i*w/6; tube([(x,-d,.3),(x,-d,.06),(x,d,.06),(x,d,.3)],.009,'b',smooth=False)
    for s in(-1,1):
        for y in(-d,d): cyl(.025,.06,(s*w,y,0),'b')
    for i in range(5): plate(.33,(-.45+i*.15,0,.4),'a',(0,pi/2-.12,0))
    cup(.42,0,.09)
def cama():
    box(1.6,1.9,.22,(0,0,.08),'b',.03)
    for x in(-.7,.7):
        for y in(-.85,.85): cyl(.04,.1,(x,y,0),'b')
    box(1.7,.08,.95,(0,.98,0),'b',.04); box(1.54,1.84,.24,(0,0,.29),'a',.09)
    from mathutils import noise
    def f(u,v):
        x=(u-.5)*1.86; y=-1.0+v*1.45; e=max(0,abs(x)-.76); f0=max(0,-.9-y); z=.575-min(.33,e*3.2)-min(.33,f0*3.2)+.022*noise.noise(Vector((x*3,y*3,1)))
        return (math.copysign(min(abs(x),.80+.02*math.sin(y*14)*min(1,e*9)),x),max(y,-.965),z)
    sheet(f,120,90,'a',.035); box(1.62,.32,.05,(0,.36,.565),'b',.024)
    for x in(-.38,.38): cushion(.7,.46,.2,(x,.68,.56),'a',(.5,0,0),seed=x)
def fold(w,d,h,z,mt='a',loc=(0,0),n=2):
    for i in range(n): box(w-.01*i,d-.012*(i%2),h/n*1.02,(loc[0],loc[1],z+i*h/n),mt,h/n*.48)
def lencol():
    z=0
    for i,(mt,h) in enumerate((('a',.17),('b',.13),('a',.17))): fold(.95-.03*i,.7-.02*i,h,z,mt,(.012*(-1)**i,0),3 if h>.15 else 2); z+=h
    tube([(-.02,-.36,.0),(-.02,-.365,z*.5),(-.02,-.345,z+.012),(-.02,.0,z+.014),(-.02,.36,z)],.012,'b')
    b=branch(.5,(.1,0),4,'leafp','b',(0,0,0),.12,9,.005); group(b,(-.25,-.12,z+.03),(pi/2-.05,0,-1.2))
def fronha():
    z=0
    for k,(x,r,mt) in enumerate(((0,.05,'a'),(.03,-.07,'b'),(-.02,.04,'a'))):
        o=[cushion(.92,.6,.2,(0,0,0),mt,seed=k*3,wr=.02,e=.3),box(1.08,.74,.02,(0,0,.09),mt,.008)]; group(o,(x,0,z),(0,0,r)); z+=.165
def travesseiro():
    cushion(1.1,.72,.36,(0,.05,0),'a',seed=2,wr=.02); cushion(1.05,.7,.36,(.04,.02,.27),'a',(0,.03,.14),seed=7,wr=.02)
def almofadas():
    cushion(.85,.85,.32,(-.14,.3,.42),'a',(pi/2-.22,0,.18),e=.42,seed=1); cushion(.66,.66,.28,(.27,-.06,.33),'b',(pi/2-.3,.0,-.22),e=.42,seed=5)
def tapete():
    sheet(lambda u,v:(-.5+u,-.95+1.5*v,.02+.004*math.sin(v*20)),mt='a',t=.03)
    for y in(-.8,-.74,.1,.16): box(1.0,.022,.012,(0,y,.032),'b',.004)
    for i in range(9): poly([(-.05,0),(0,-.09),(.05,0),(0,.09)],.012,(-.4+i*.1,-.32,.032),'b')
    for i in range(34): tube([(-.49+i*.0297,-.95,.02),(-.49+i*.0297+.004*(-1)**i,-1.05,.008)],.006,'b',smooth=False)
    def sp(u,v):
        t=v*5*pi; r=.21-.026*t/ (pi); r=max(r,.04); return (-.5+u,.55+r*math.sin(t),.225-r*math.cos(t))
    sheet(sp,4,220,'a',.026)
def ventilador():
    lathe([(.3,0),(.31,.02),(.28,.05),(.06,.08),(.035,.12),(.001,.12)]); cyl(.025,.95,(0,0,.08),'b'); cyl(.045,.12,(0,0,.62),'b')
    g=[lathe([(.11,0),(.12,.05),(.1,.2),(.05,.24),(.001,.24)],(0,.02,0),'a',(-pi/2,0,0))]
    for y,R in((-.16,.38),(-.02,.38)): g.append(ring(R,.016,(0,y,0),'a',(pi/2,0,0),24))
    for k in range(28):
        a=k*2*pi/28; c,s=math.cos(a),math.sin(a); g.append(tube([(.07*c,-.2,.07*s),(.24*c,-.2,.24*s),(.38*c,-.16,.38*s),(.38*c,-.02,.38*s)],.005,'a'))
    g.append(cyl(.08,.03,(0,-.19,0),'b',(pi/2,0,0)))
    for k in range(4):
        a=k*pi/2+.3; o=poly([(.05,-.05),(.2,-.12),(.32,-.1),(.34,.04),(.2,.1),(.05,.05)],.012,(0,-.09,0),'b',(0,0,0),.004); o.rotation_euler=(pi/2,0,0); e=group([o]); e.rotation_euler=(0,a,0); g.append(e)
    group(g,(0,-.02,1.22),(-.12,0,-.0))
def stick(L,mt='a'): return [cyl(.022,L,(0,0,0),mt,b=.01)]
def vassoura():
    g=stick(1.35,'b'); [setattr(o,'location',(0,0,.4)) for o in g]
    g.append(box(.46,.13,.1,(0,0,.33),'a',.035))
    for i in range(24):
        for j in range(4): x=-.2+i*.0174; y=-.045+j*.03; g.append(tube([(x,y,.34),(x*1.22,y*1.3,.0)],.0085,'a',smooth=False))
    group(g,(0,0,0),(0,.13,0))
def rodo():
    g=[cyl(.022,1.55,(0,0,.1),'b'),lathe([(.04,.0),(.04,.14),(.026,.17),(.001,.17)],(0,0,.09),'a'),box(.72,.07,.07,(0,0,.06),'a',.025),box(.7,.014,.08,(0,0,0),'c',.004)]
    group(g,(0,0,0),(-.06,.12,0))
def balde():
    vessel(.31,.42,.62,.025); ring(.425,.022,(0,0,.62),'a'); ring(.385,.012,(0,0,.46),'b')
    tube([(.43*math.cos(t),-.06-.28*math.sin(t),.58+.05*math.sin(t)-.12*math.sin(t)) for t in [i*pi/10 for i in range(11)]],.014,'b')
    for s in(-1,1): cyl(.04,.03,(s*.425,-.06,.58),'b',(0,s*pi/2,0))
def pano():
    tube([(-.55,0,1.2),(.55,0,1.2)],.022,'b',smooth=False)
    for s in(-1,1): cyl(.04,.03,(s*.55,0,1.2),'b',(0,s*pi/2,0)); tube([(s*.48,0,1.2),(s*.48,.16,1.2)],.016,'b',smooth=False)
    def mk(dy,z0,mt,w,x0): return sheet(lambda u,v:(x0+(-w/2+w*u)*(1-.1*v*(1-v)),dy+.035*math.sin(u*15+1)*(.25+v)-(.03 if v>.02 else 0),1.225-(1.225-z0)*v),110,60,mt,.012)
    mk(-.01,.12,'a',.62,-.12); mk(.0,.36,'b',.36,.3)
    for z in(.24,.3,.42): sheet(lambda u,v,z=z:(-.12+(-.31+.62*u)*(1-.1*.8*.2),-.049+.035*math.sin(u*15+1)*(.25+(1.225-z)/1.1),z+.022*v),110,2,'b',.004)
def lixeira():
    cyl(.34,.05,(0,0,0),'b'); lathe([(.33,.05),(.33,.86),(.32,.87),(.001,.87)]); lathe([(.345,.88),(.35,.9),(.34,.96),(.24,1.02),(.001,1.04)],mt='b')
    box(.15,.18,.03,(0,-.4,.03),'b',.012); tube([(-.06,0,1.03),(-.06,0,1.08),(.06,0,1.08),(.06,0,1.03)],.012,'a',smooth=False)
def escova():
    vessel(.17,.17,.4,.02); lathe([(.12,.42),(.12,.44),(.03,.47),(.018,.5),(.018,1.0),(.03,1.02),(.03,1.12),(.001,1.13)],mt='b'); ring(.17,.012,(0,0,.4),'a')
def varal():
    w=.6
    for s in(-1,1):
        x=s*w; tube([(x,-.45,0),(x,.36,.95)],.018,'a',smooth=False); tube([(x*.95,.45,0),(x*.95,-.36,.95)],.018,'a',smooth=False)
        tube([(x,.36,.95),(x,.62,1.12)],.014,'a',smooth=False); tube([(x*.95,-.36,.95),(x*.95,-.62,1.12)],.014,'a',smooth=False)
    for i in range(6): y=-.36+i*.144; tube([(-w,y,.95),(w,y,.95)],.009,'b',smooth=False)
    for y,z in((.49,1.035),(.62,1.12),(-.49,1.035),(-.62,1.12)): tube([(-w,y,z),(w,y,z)],.009,'b',smooth=False)
    for y in(-.45,.45): tube([(-w,y,.0),(w,y,.0)],.014,'a',smooth=False)
    sheet(lambda u,v:(-.34+.42*u,-.63+(.02 if v>.5 else -.02)+.014*math.sin(u*16)*(abs(v-.5)*2),1.135-.62*abs(v-.5)*2+.0),60,60,'a',.012)
def pin(loc,rot,mt='a'):
    a=[(0,0),(.07,0),(.075,.34),(.1,.42),(.1,.62),(.07,.72),(.05,1.0),(.0,1.0),(.012,.7),(.03,.58),(.012,.45)]
    g=[poly(a,.13,(0,.065,0),mt,(pi/2,0,0),.01),poly([(-x,y) for x,y in a][::-1],.13,(-.012,.065,0),mt,(pi/2,0,0),.01)]
    for y in(-.05,0,.05): g.append(ring(.045,.012,(-.006,y,.5),'b',(pi/2,0,0),10))
    return group(g,loc,rot)
def pregadores():
    pin((-.25,.12,0),(0,0,.35)); pin((.32,.2,0),(0,0,-.4),'b'); pin((-.42,-.35,.1),(0,pi/2,.35))
def ferro():
    def out(s,z): return [(s*x,s*y*.98,z) for x,y in base]
    base=[(.62*math.cos(t)*(1) if math.cos(t)>0 else .42*math.cos(t),.27*(abs(math.sin(t))**.8)*math.copysign(1,math.sin(t))*(1 if math.cos(t)<=0 else (1-math.cos(t)**2.2)**.4)) for t in [i*2*pi/64+.001 for i in range(64)]]
    def loft(L,mt):
        v=[p for s,z in L for p in out(s,z)]; n=64; f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(L)-1) for i in range(n)]; f+=[tuple(reversed(range(n))),tuple(range((len(L)-1)*n,len(L)*n))]; return mesh(v,f,mt)
    loft([(.98,0),(1,.01),(1,.05),(.98,.06)],'b'); loft([(.95,.06),(.96,.09),(.9,.18),(.76,.26),(.6,.3),(.4,.31)],'a')
    tube([(-.26,0,.26),(-.34,0,.46),(-.2,0,.58),(.12,0,.55),(.3,0,.4),(.3,0,.26)],.05,'a'); cyl(.07,.04,(.06,0,.3),'b'); tube([(-.32,0,.4),(-.5,0,.42),(-.62,.12,.2),(-.6,.3,.02),(-.3,.5,.015),(.1,.45,.015)],.014,'b')
def cabides():
    tube([(-.0,-.75,1.25),(0,.6,1.25)],.022,'b',smooth=False)
    for i in range(5):
        y=-.55+i*.24; mt='a' if i!=2 else 'b'; z=.02
        g=[tube([(-.52,0,.62),(-.3,0,.75),(0,0,.92),(.3,0,.75),(.52,0,.62)],.026,mt),tube([(-.5,0,.615),(.5,0,.615)],.014,mt,smooth=False),tube([(0,0,.92),(0,0,1.02),(.055,0,1.08),(.05,0,1.17),(-.02,0,1.2),(-.07,0,1.15)],.009,'b')]
        group(g,(.02,y,.085),(0,0,.1*(i%2)-.05))
def televisao():
    box(1.5,.05,.86,(0,0,.14),'a',.018); box(1.44,.012,.8,(0,-.028,.17),'c',.006)
    box(.5,.26,.03,(0,.02,0),'b',.012); box(.09,.05,.16,(0,.02,.02),'b',.01); cyl(.008,.01,(.68,-.03,.155),'b',(pi/2,0,0))
def cuscuzeira():
    vessel(.34,.36,.44,.02); ring(.365,.016,(0,0,.44),'b'); vessel(.35,.37,.4,.02,loc=(0,0,.45)); ring(.375,.016,(0,0,.85),'b')
    lathe([(.375,.86),(.37,.89),(.25,1.0),(.1,1.05),(.001,1.055)]); lathe([(.045,1.05),(.035,1.09),(.075,1.13),(.065,1.16),(.001,1.165)],mt='b')
    for z in(.3,.72):
        for s in(-1,1): tube([(s*.35,-.1,z),(s*.48,-.085,z+.015),(s*.48,.085,z+.015),(s*.35,.1,z)],.024,'b')
def concha_(x,rx,mt,h=0):
    g=[tube([(0,0,1.28),(0,0,.35),(0,-.02,.24),(0,-.09,.2)],.017,mt),lathe([(.001,0),(.08,.015),(.145,.08),(.155,.13),(.145,.13),(.075,.03),(.001,.022)],(0,-.17,.08),mt),tube([(0,0,1.28),(0,-.02,1.35),(0,-.07,1.35),(0,-.08,1.3)],.015,mt)]
    return group(g,(x,0,h),(0,rx,0))
def suporte(L=.5):
    tube([(-L,.03,1.33),(L,.03,1.33)],.02,'b',smooth=False)
    for s in(-1,1): cyl(.035,.03,(s*L,.03,1.33),'b',(0,s*pi/2,0)); tube([(s*L*.9,.03,1.33),(s*L*.9,.2,1.33)],.014,'b',smooth=False)
def toalha():
    def dobrada(z,w,d,mt):
        for i in range(3): box(w-.012*i,d-.02*(i%2),.066,(0,0,z+i*.062),mt,.031)
        for x in(-.02,.02): box(.012,d+.004,.19,(w*.32+x,0,z+.002),'b' if mt=='a' else 'a',.005)
    dobrada(0,1.0,.66,'a'); dobrada(.2,.96,.64,'b'); dobrada(.4,.98,.65,'a')
    # uma enrolada por cima, com a espiral à mostra
    def sp(u,v):
        t=v*7*pi; q=.155-.0185*t/pi; q=max(q,.02); return (-.42+.84*u,q*math.sin(t),.755-q*math.cos(t))
    sheet(sp,4,260,'b',.02)
def conchas():
    suporte(); concha_(-.26,0,'a'); concha_(.02,0,'b',.0); concha_(.3,0,'a')
def espatulas():
    suporte()
    def e(x,w,h,mt,f):
        g=[tube([(0,0,.45),(0,0,1.28)],.017,mt,smooth=False),tube([(0,0,1.28),(0,-.02,1.35),(0,-.07,1.35),(0,-.08,1.3)],.015,mt)]
        pts=[(-w*.8,.46),(-w,.4),(-w,.46-h),(-w*.9,.44-h),(w*.9,.44-h),(w,.46-h),(w,.4),(w*.8,.46)]
        g.append(poly(pts[::-1],.018,(0,.009,0),mt,(pi/2,0,0),.007))
        if f:
            for k in(-1,0,1): g.append(box(.022,.024,h*.6,(k*w*.5,-.002,.43-h*.82),'c',.008))
        group(g,(x,0,0))
    e(-.28,.105,.34,'a',False); e(.02,.12,.3,'b',True); e(.31,.085,.36,'a',False)
IT={'airfryer':airfryer,'liquidificador':liquidificador,'chaleira':chaleira,'sanduicheira':sanduicheira,'micro-ondas':microondas,'bebedouro':bebedouro,'panela':panela,'panela-de-pressao':pressao,'utensilios':utensilios,'tabua':tabua,'potes':potes,'pratos':pratos,'talheres':talheres,'xicaras':xicaras,'copos':copos,'jarra':jarra,'garrafa-termica':garrafa,'escorredor':escorredor,'roupa-de-cama':cama,'lencol':lencol,'fronha':fronha,'travesseiro':travesseiro,'almofadas':almofadas,'tapete':tapete,'ventilador':ventilador,'vassoura':vassoura,'rodo':rodo,'balde':balde,'pano-de-prato':pano,'lixeira':lixeira,'escova-sanitaria':escova,'varal':varal,'pregadores':pregadores,'ferro':ferro,'cabides':cabides,'televisao':televisao,'cuscuzeira':cuscuzeira,'conchas':conchas,'toalha':toalha,'espatulas':espatulas}
VIEW={'toalha':(26,18),'televisao':(24,12),'conchas':(18,8),'espatulas':(18,8),'talheres':(8,58),'tapete':(28,30),'roupa-de-cama':(32,28),'cabides':(52,14),'lencol':(24,22),'fronha':(24,26),'ferro':(-28,18),'pratos':(18,20),'pano-de-prato':(14,8),'rodo':(12,8),'vassoura':(12,8),'ventilador':(24,8),'balde':(20,24),'copos':(14,16)}
PAL={'gesso':dict(a='#efe8da',b='#d6c8b0',c='#a99c86',g='#f3eee2',leafp='#d6c8b0'),'salvia':dict(a='#8d9678',b='#e6dcc8',c='#354638',g='#a7af94',leafp='#e6dcc8')}
def build(slug,pal,out,w=560,h=700,s=40):
    reset()
    for k,c in PAL[pal].items(): mat(k,c,.78,.12,45)
    mat('set','#ebe2d2',.95,.05,30)
    IT[slug](); P=bounds(); az,el=VIEW.get(slug,(26,15)); az,el=map(math.radians,(az,el))
    lo=Vector([min(p[i] for p in P) for i in range(3)]); hi=Vector([max(p[i] for p in P) for i in range(3)]); S=max(hi-lo); c=(lo+hi)/2
    d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); lens=70
    r=Vector((math.cos(az),math.sin(az),0)); u=r.cross(-d)
    tw=.5*28.8/lens; th=.5*36/lens   # sensor vertical 36mm
    for _ in range(4):
        D=max(max(abs((p-c).dot(r))/tw/.72+(p-c).dot(d),abs((p-c).dot(u))/th/.66+(p-c).dot(d)) for p in P)
        us=[(p-c).dot(u)/(D-(p-c).dot(d)) for p in P]; rs=[(p-c).dot(r)/(D-(p-c).dot(d)) for p in P]
        c=c+u*D*(max(us)+min(us))/2+r*D*(max(rs)+min(rs))/2
    cm=camera(c+d*D,c,lens); cm.data.shift_y=.035; k=S
    # fundo infinito alinhado à câmera
    b=lo.z-.0; R=1.2*k; back=max((p-c).dot(Vector((-d.x,-d.y,0)).normalized()) for p in P)+.45*k; W=14*k; prof=[(-9*k,0),(back-0,0)]+[(back+R*math.sin(t),R-R*math.cos(t)) for t in [i*pi/2/16 for i in range(1,17)]]+[(back+R,12*k)]
    f=Vector((-math.sin(az),math.cos(az),0)); v=[];q=[]
    for a,z in prof:
        for s_ in(-1,1): v.append(Vector((c.x,c.y,0))+r*s_*W/2+f*a+Vector((0,0,b+z)))
    for i in range(len(prof)-1): q.append((2*i,2*i+1,2*i+3,2*i+2))
    o=mesh(v,q,'set'); o['set']=1
    # sol de janela
    sun=(r*-1.25+f*-.75+Vector((0,0,1.25))).normalized(); light('SUN',c+sun*6*k,c,4.2,'#fff0d8',ang=.05)
    t=c+f*(back*.6)+Vector((0,0,.25*k)); ax=sun.cross(Vector((0,0,1))).normalized(); ay=ax.cross(sun)
    q0=t+sun*4*k; ww,hh=1.25*k,1.55*k
    def pl(x0,x1,y0,y1):
        o=mesh([q0+ax*x+ay*y for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))],[(0,1,2,3)],None); o['set']=1; o.visible_camera=False; o.visible_diffuse=False
    big=9*k; pl(-big,-ww,-big,big);pl(ww,big,-big,big);pl(-ww,ww,hh,big);pl(-ww,ww,-big,-hh); m=.045*k; pl(-m,m,-hh,hh)
    for y in(-.33,.33): pl(-ww,ww,y*hh*1.0-m,y*hh+m)
    world('#f3ead9',.62); a=light('AREA',c-r*2.6*k-f*2*k+Vector((0,0,2.2*k)),c,38*k*k,'#fff4e4',2.2*k)
    cycles(w,h,s,out,.42); bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); S=sys.argv[2:] or list(IT)
    pals=os.environ.get('PAL','gesso,salvia').split(','); q=float(os.environ.get('Q','1'))
    for s in S:
        for p in pals: build(s,p,f'{out}/{s}-{p}.png',int(560*q),int(700*q),int(os.environ.get('SPP','40')))
