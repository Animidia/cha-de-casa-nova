"""O porquinho de cerâmica e a moeda, com fundo transparente. Uso: python porquinho.py PASTA LADO SPP"""
import sys,os,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
out,N,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); os.makedirs(out,exist_ok=True); pi=math.pi
def suave(p,n=8):
    q=[Vector((r,z)) for r,z in p]; o=[]
    for i in range(len(q)-1):
        a,b,c,d=q[max(i-1,0)],q[i],q[i+1],q[min(i+2,len(q)-1)]
        for k in range(n):
            t=k/n; v=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); o.append((max(v.x,.001),v.y))
    return o+[tuple(q[-1])]
def corpo(d):
    lathe(suave([(.001,-.375),(.07,-.372),(.16,-.35),(.25,-.29),(.315,-.2),(.35,-.09),(.36,.02),(.345,.14),(.3,.25),(.22,.335),(.12,.38),(.001,.392)]),(0,0,.42),'a',(0,pi/2,0),n=128)
    lathe([(.001,0),(.1,.0),(.118,.012),(.124,.05),(.116,.1),(.1,.115),(.06,.108),(.001,.106)],(-.335,0,.42),d,(0,-pi/2,0))
    for s in(-1,1): lathe([(.001,0),(.017,.002),(.02,.009),(.001,.01)],(-.446,s*.045,.425),'esc',(0,-pi/2,0))
    for x in(-.17,.17):
        for y in(-.16,.16): lathe([(.05,0),(.062,.008),(.068,.05),(.085,.2),(.001,.24)],(x,y,0),d)
    for y in(-1,1):
        cush=cushion(.2,.24,.07,(-.2,y*.15,.72),d,(y*-.35,-.15,y*.55),e=.6,wr=0)
        lathe([(.001,0),(.022,.004),(.024,.014),(.012,.022),(.001,.023)],(-.268,y*.2,.545),'esc',(0,-pi/2-.1,y*-.95))
    tube([(.38,0,.47),(.44,.02,.52),(.47,-.02,.47),(.43,-.04,.44),(.42,0,.5),(.47,.02,.55)],.015,d)
    cylb=box(.24,.05,.02,(.03,0,.768),'esc',.01)
for nome,d in(('porquinho-gesso','a'),('porquinho-salvia','s')):
    reset(); mat('a','#f6efe2',.62,.1,26); mat('s','#8f9d80',.65,.1,26); mat('esc','#6d6350' if d=='a' else '#263b32',.7)
    corpo(d)
    g=mesh([(-6,-6,0),(6,-6,0),(6,6,0),(-6,6,0)],[(0,1,2,3)],'a'); g.is_shadow_catcher=True
    light('AREA',(-2.2,-2.0,2.6),(0,0,.4),120,'#fff0dc',1.1); light('AREA',(2.5,-2.5,1.2),(0,0,.4),22,'#fff6ea',2.5); world('#f3ead9',.55)
    camera((-.95,-3.6,1.12),(.0,0,.44),88); bpy.context.scene.render.film_transparent=True
    cycles(N,N,SPP,f'{out}/{nome}.png',.4); bpy.context.scene.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
reset(); mat('m','#c8b58c',.38,.05,30); mat('n','#b39f74',.45)
cyl(.5,.07,(0,0,0),'m',(pi/2,0,0),b=.02); ring(.4,.014,(0,-.07,0),'n',(pi/2,0,0),32)
for o in branch(.6,(.0,0),5,'n','n',(0,0,0),.17,8,.01): o.scale=(1,.15,1); o.location=o.location+Vector((0,-.075,-.3)) if o.type=='MESH' else Vector((0,-.075,-.3))
light('AREA',(-2,-3,3),(0,0,0),190,'#fff0dc',1.5); world('#f3ead9',.6); camera((-.7,-4,.5),(0,0,0),110); bpy.context.scene.render.film_transparent=True
cycles(200,200,40,f'{out}/moeda.png',.2); bpy.context.scene.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
