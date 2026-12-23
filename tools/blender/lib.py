import bpy,json,math,os,random,sys
from mathutils import Vector,Matrix,Euler
ROOT=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')
P=json.load(open(ROOT+'/plan.json')); FH=P['FH']; FL=P['FLOORS']; W=P['W']; D=P['D']; TOP=FH*(FL+1)
R=random.Random(4)
LEAN=False
bpy.ops.wm.read_factory_settings(use_empty=True); SC=bpy.context.scene; COL=SC.collection
_m={}
def tex(name,scale=1.0,tint=None,rough=None,nor=.8,val=1.0,sat=1.0,bump=0,disp=None):
    """PBR material from Poly Haven maps, projected in world metres (scale = size of one tile in metres)"""
    k=('t',name,scale,str(tint),rough,nor,val,sat,bump)
    if k in _m: return _m[k]
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    g=n.new('ShaderNodeNewGeometry'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/scale,)*3; l.new(g.outputs['Position'],mp.inputs[0])
    def im(s,cs):
        f=f'{ROOT}/ph/t/{name}_{s}.jpg'
        if not os.path.exists(f): return None
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f,check_existing=True); t.image.colorspace_settings.name=cs; t.projection='BOX'; t.projection_blend=.08; l.new(mp.outputs[0],t.inputs[0]); return t
    c=im('diff','sRGB'); hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=val; hs.inputs['Saturation'].default_value=sat; l.new(c.outputs[0],hs.inputs['Color']); out=hs.outputs[0]
    if tint:
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[0].default_value=tint[3]; l.new(out,mx.inputs[6]); mx.inputs[7].default_value=(*tint[:3],1); out=mx.outputs[2]
    # large soft variation so big surfaces do not look flat
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.35; nz.inputs['Detail'].default_value=6; l.new(g.outputs['Position'],nz.inputs['Vector'])
    mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.86; mr.inputs['To Max'].default_value=1.1; l.new(nz.outputs[0],mr.inputs[0])
    ml=n.new('ShaderNodeMix'); ml.data_type='RGBA'; ml.blend_type='MULTIPLY'; ml.inputs[0].default_value=1; l.new(out,ml.inputs[6]); l.new(mr.outputs[0],ml.inputs[7]); l.new(ml.outputs[2],b.inputs['Base Color'])
    r=im('rough','Non-Color')
    if rough is not None: b.inputs['Roughness'].default_value=rough
    elif r: l.new(r.outputs[0],b.inputs['Roughness'])
    q=im('nor','Non-Color')
    if q: nm=n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=nor; l.new(q.outputs[0],nm.inputs[1]); l.new(nm.outputs[0],b.inputs['Normal'])
    _m[k]=m; return m
def plain(name,c,rough=.5,metal=0,**k):
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    _m[name]=m; return m
def paint(name,c,rough=.7,nor=.35):  # painted plaster: fine texture, slight weathering
    k='p'+name
    if k in _m: return _m[k]
    m=tex('plastered_wall',1.6,(*c,.975),rough,nor).copy(); m.name=name; _m[k]=m; return m
def glass(name='glass',c=(.75,.85,.86)):
    if name in _m: return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); o=n.new('ShaderNodeOutputMaterial'); mx=n.new('ShaderNodeMixShader'); f=n.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.9
    t=n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(*c,1); g=n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.015; l.new(f.outputs[0],mx.inputs[0]); l.new(t.outputs[0],mx.inputs[1]); l.new(g.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o.inputs[0]); _m[name]=m; return m
class Mesh:
    """Collects boxes and bars in plan coordinates: x right, h up, z towards the street"""
    def __init__(s): s.v=[];s.f=[]
    def box(s,w,h,d,x,y,z,M=None):  # y = underside
        i=len(s.v); c=[(sx*w/2,sy*h/2,sz*d/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
        for p in c:
            q=Vector(p); q=(M@q if M else q)+Vector((x,y+h/2,z)); s.v.append((q.x,-q.z,q.y))
        for a in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)): s.f.append(tuple(i+k for k in a))
        return s
    def bar(s,a,b,r,n=8):
        a=Vector(a);b=Vector(b);d=(b-a); L=d.length; q=Vector((0,1,0)).rotation_difference(d); i=len(s.v)
        for e in(0,L):
            for k in range(n): p=q@Vector((math.cos(k*math.tau/n)*r,e,math.sin(k*math.tau/n)*r))+a; s.v.append((p.x,-p.z,p.y))
        for k in range(n): s.f.append((i+k,i+(k+1)%n,i+n+(k+1)%n,i+n+k))
        s.f.append(tuple(i+k for k in range(n))[::-1]); s.f.append(tuple(i+n+k for k in range(n))); return s
    def make(s,name,mat,bevel=0,smooth=False,col=None):
        if not s.v: return None
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); me.validate(); me.update()
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        o=bpy.data.objects.new(name,me); (col or COL).objects.link(o); me.materials.append(mat)
        if smooth:
            for p in me.polygons: p.use_smooth=True
        if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2; b.limit_method='ANGLE'
        return o
def pieces(w,h):
    out=[];p=w['a']
    for q in sorted(w['holes'],key=lambda q:q['at']):
        l=q['at']-q['w']/2;r=q['at']+q['w']/2
        if l>p+1e-4: out.append(((p+l)/2,l-p,0,h))
        if q['v']>.03: out.append((q['at'],q['w'],0,q['v']))
        if q['v']+q['h']<h: out.append((q['at'],q['w'],q['v']+q['h'],h-q['v']-q['h']))
        p=r
    if w['b']>p+1e-4: out.append(((p+w['b'])/2,w['b']-p,0,h))
    return out
_a={}
def asset(name,parts=None):
    """Load a Poly Haven model once and keep it as a hidden collection for instancing"""
    k=(name,parts)
    if k in _a: return _a[k]
    f=f'{ROOT}/ph/m/{name}/{name}.blend'; have=set(bpy.data.images)
    with bpy.data.libraries.load(f,link=False) as(a,b): b.objects=a.objects
    for i in bpy.data.images:
        if i not in have and i.filepath: 
            q=f'{ROOT}/ph/m/{name}/textures/'+os.path.basename(i.filepath.replace('\\','/'))
            if os.path.exists(q): i.filepath=q
    obs=[o for o in b.objects if o and o.type=='MESH' and not o.name.startswith('WGT')]
    if LEAN and any('LOD1' in o.name for o in obs): obs=[o for o in obs if 'LOD1' in o.name]  # one detail level is enough at a distance
    if parts is not None: obs=[sorted(obs,key=lambda o:o.name)[parts]]
    c=bpy.data.collections.new(name)
    for o in obs: c.objects.link(o)
    tmp=bpy.data.collections.new('tmp'); COL.children.link(tmp); [tmp.objects.link(o) for o in obs]; bpy.context.view_layer.update()
    pts=[o.matrix_world@Vector(q) for o in obs for q in o.bound_box]; lo=Vector([min(p[i] for p in pts) for i in range(3)]); hi=Vector([max(p[i] for p in pts) for i in range(3)])
    COL.children.unlink(tmp); bpy.data.collections.remove(tmp); c.instance_offset=((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z); _a[k]=(c,hi-lo); print('ASSET',name,len(obs),[round(v,2) for v in hi-lo]); return _a[k]
def put(name,x,z,y=0,rot=0,size=None,h=None,parts=None,col=None):
    c,d=asset(name,parts); e=bpy.data.objects.new(name,None); e.instance_type='COLLECTION'; e.instance_collection=c; (col or COL).objects.link(e)
    s=(h/d.z) if h else (size/max(d.x,d.y) if size else 1); e.scale=(s,)*3; e.location=(x,-z,y); e.rotation_euler=(0,0,math.radians(rot)); return e
def sky(rot,strength=1,film=False):
    w=bpy.data.worlds.new('w'); SC.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; e=n.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(ROOT+'/ph/sky.hdr'); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.radians(rot)); l.new(tc.outputs['Generated'],mp.inputs[0]); l.new(mp.outputs[0],e.inputs[0]); l.new(e.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=strength; SC.render.film_transparent=film
def render(out,rx,ry,samples,exposure=0,look='AgX - Medium High Contrast'):
    out=os.path.abspath(out)
    SC.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences
    pr.compute_device_type='OPTIX'; pr.get_devices(); [setattr(d,'use',d.type=='OPTIX') for d in pr.devices]
    c=SC.cycles; c.device='GPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=8; c.transparent_max_bounces=24; c.sample_clamp_indirect=6; c.caustics_reflective=c.caustics_refractive=False
    SC.view_settings.view_transform='AgX'; SC.view_settings.look=look; SC.view_settings.exposure=exposure; SC.render.use_persistent_data=True
    SC.render.resolution_x=rx; SC.render.resolution_y=ry; SC.render.image_settings.file_format='PNG'; SC.render.image_settings.color_mode='RGBA' if SC.render.film_transparent else 'RGB'; SC.render.filepath=out; bpy.ops.render.render(write_still=True); print('DONE',out)
