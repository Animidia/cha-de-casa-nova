"""Kit de modelagem: formas simples em gesso, usadas em todas as imagens do site."""
import bpy, math, random
from mathutils import Vector
M = {}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); M.clear()
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(name,color,rough=.85,bump=.0,scale=60,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links
    b=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=srgb(color); b.inputs['Roughness'].default_value=rough
    if emit:
        b.inputs['Emission Color'].default_value=srgb(color); b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=8
        k=n.new('ShaderNodeBump'); k.inputs['Strength'].default_value=bump; k.inputs['Distance'].default_value=.02
        co=n.new('ShaderNodeTexCoord'); l.new(co.outputs['Object'],t.inputs['Vector'])
        l.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],k.inputs['Height']); l.new(k.outputs['Normal'],b.inputs['Normal'])
    M[name]=m; return m
def _add(me,mt,loc=(0,0,0),rot=(0,0,0),smooth=True,bevel=0,seg=4,sub=0):
    o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o)
    o.location=loc; o.rotation_euler=rot
    if mt: me.materials.append(M[mt])
    if smooth:
        for p in me.polygons: p.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(40))
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.harden_normals=False
        for p in me.polygons: p.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(180))
    if sub:
        s=o.modifiers.new('s','SUBSURF'); s.levels=sub; s.render_levels=sub
    return o
def mesh(v,f,mt='a',**k):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(p) for p in v],[],f); me.update(); me.validate(); return _add(me,mt,**k)
def box(sx,sy,sz,loc=(0,0,0),mt='a',r=.02,rot=(0,0,0)):
    """Caixa apoiada: loc é o centro da base."""
    x,y=sx/2,sy/2; v=[(a,b,c) for c in(0,sz) for a,b in((-x,-y),(x,-y),(x,y),(-x,y))]
    f=[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]
    return mesh(v,f,mt,loc=loc,rot=rot,bevel=min(r,sx*.45,sy*.45,sz*.45))
def lathe(p,loc=(0,0,0),mt='a',rot=(0,0,0),n=72,sq=0):
    v=[];f=[]
    for r,z in p:
        for i in range(n):
            a=2*math.pi*i/n; c,s=math.cos(a),math.sin(a)
            k=1 if not sq else (abs(c)**sq+abs(s)**sq)**(-1/sq)
            v.append((r*k*c,r*k*s,z))
    for j in range(len(p)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    f.append(tuple(reversed(range(n)))); f.append(tuple(range((len(p)-1)*n,len(p)*n)))
    return mesh(v,f,mt,loc=loc,rot=rot)
def cyl(r,h,loc=(0,0,0),mt='a',rot=(0,0,0),b=.01):
    b=min(b,r*.45,h*.45); k=[(b*(1-math.cos(t)),b*(1-math.sin(t))) for t in (0,.4,.8,1.2,1.57)]
    p=[(r-b+b*math.cos(t),b-b*math.sin(t)) for t in (1.57,1.2,.8,.4,0)]+[(r-b+b*math.cos(t),h-b+b*math.sin(t)) for t in (0,.4,.8,1.2,1.57)]
    return lathe(p,loc,mt,rot)
def tube(pts,r=.02,mt='a',cyc=False,smooth=True,loc=(0,0,0),rot=(0,0,0),flat=1):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.resolution_u=16; c.use_fill_caps=True
    if smooth and len(pts)>2:
        s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for q,p in zip(s.bezier_points,pts): q.co=p; q.handle_left_type=q.handle_right_type='AUTO'
    else:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1)
        for q,p in zip(s.points,pts): q.co=(*p,1)
    s.use_cyclic_u=cyc; o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); c.materials.append(M[mt]); o.location=loc; o.rotation_euler=rot
    return o
def ring(R,r,loc=(0,0,0),mt='a',rot=(0,0,0),n=16):
    return tube([(R*math.cos(2*math.pi*i/n),R*math.sin(2*math.pi*i/n),0) for i in range(n)],r,mt,True,True,loc,rot)
def poly(pts,t,loc=(0,0,0),mt='a',rot=(0,0,0),r=.008):
    n=len(pts); v=[(x,y,0) for x,y in pts]+[(x,y,t) for x,y in pts]
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return mesh(v,f,mt,loc=loc,rot=rot,bevel=r,seg=3)
def sheet(fn,nu=80,nv=60,mt='a',t=.01,loc=(0,0,0),rot=(0,0,0)):
    v=[fn(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]; w=nu+1
    f=[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(nv) for i in range(nu)]
    o=mesh(v,f,mt,loc=loc,rot=rot); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=t; s.offset=0; return o
def cushion(w,d,h,loc=(0,0,0),mt='a',rot=(0,0,0),e=.38,wr=.006,seed=0):
    """Almofada: superfície inflada com leves rugas."""
    from mathutils import noise
    n=56; v=[];f=[];W=n+1
    for s in(1,-1):
        for j in range(W):
            for i in range(W):
                x=2*i/n-1;y=2*j/n-1; q=max(0,(1-x**2)*(1-y**2))**e
                pin=1-.07*(1-abs(x)**2)*abs(y)**3; pin2=1-.07*(1-abs(y)**2)*abs(x)**3
                nz=noise.noise(Vector((x*3+seed,y*3,s)))*wr*min(1,q*2)
                v.append((x*w/2*pin2,y*d/2*pin,h/2+s*(h/2*q)+nz))
    for s in(0,1):
        for j in range(n):
            for i in range(n):
                a=s*W*W+j*W+i; g=(a,a+1,a+W+1,a+W); f.append(g if s==0 else g[::-1])
    o=mesh(v,f,mt,loc=loc,rot=rot); m=o.modifiers.new('w','WELD'); m.merge_threshold=.0005
    return o
def group(objs,loc=(0,0,0),rot=(0,0,0),s=1):
    e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(s,)*3; return e
def leaf(L,W,mt,loc,rot):
    v=[];f=[];n=10
    for i in range(n+1):
        t=i/n; w=W*math.sin(math.pi*t**.8)*.5; z=-.25*L*t*t
        v+=[(t*L,-w,z+w*.35),(t*L,0,z),(t*L,w,z+w*.35)]
    for i in range(n):
        for k in(0,1): a=i*3+k; f.append((a,a+1,a+4,a+3))
    return mesh(v,f,mt,loc=loc,rot=rot)
def branch(h=.8,lean=(.25,0),seed=1,mt='leaf',stem='stem',base=(0,0,0),L=.13,n=16,r=.006):
    R=random.Random(seed); b=Vector(base); out=[]
    def P(t): return b+Vector((lean[0]*t**1.7,lean[1]*t**1.7,h*(t-.12*t*t)))
    out.append(tube([P(i/6) for i in range(7)],r,stem))
    for i in range(n):
        t=.3+.7*i/n; az=i*2.4+R.uniform(-.4,.4)
        out.append(leaf(L*R.uniform(.75,1.15)*(1.1-.35*t),L*.3,mt,P(t),(R.uniform(-.4,.4),R.uniform(-.75,-.1),az)))
    out.append(leaf(L*.8,L*.26,mt,P(1),(0,-1.1,1)))
    return out
def bounds():
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); P=[]
    for o in bpy.context.scene.objects:
        if o.type in('MESH','CURVE') and not o.get('set'):
            e=o.evaluated_get(dg); me=e.to_mesh(); P+=[e.matrix_world@v.co for v in me.vertices]; e.to_mesh_clear()
    return P
def cycles(w,h,s,path,exp=0,look='None'):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=s; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.max_bounces=6; c.diffuse_bounces=4
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100
    sc.view_settings.view_transform='AgX'; 
    try: sc.view_settings.look=look
    except Exception as e: print(e)
    sc.view_settings.exposure=exp; sc.render.image_settings.file_format='PNG'; sc.render.filepath=path
def world(col,s):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
    b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); b.inputs[0].default_value=srgb(col); b.inputs[1].default_value=s
def light(kind,loc,target,e,col='#ffffff',size=1,ang=.02):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=srgb(col)[:3]
    if kind=='AREA': l.size=size
    if kind=='SUN': l.angle=ang
    if kind=='POINT': l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(loc,target,lens,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_fit='AUTO'; c.shift_x,c.shift_y=shift
    o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
