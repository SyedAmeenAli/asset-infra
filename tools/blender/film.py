"""One building going up, frame by frame. Usage: blender -b --factory-startup --python film.py -- OUTDIR WIDTH HEIGHT SAMPLES FRAMES [first:last:step | comma list] [day|dusk]
Uses the same parts as building.py: each trade is drawn as a band of real, solid geometry that climbs the building."""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
_a=sys.argv[sys.argv.index('--')+1:]; DIR_=os.path.abspath(_a[0]); RX,RY,SMP,NF_=map(int,_a[1:5]); sel=_a[5] if len(_a)>5 else f'0:{NF_}:1'; MODE=_a[6] if len(_a)>6 else 'day'; CAM=float(_a[7]) if len(_a)>7 else None  # CAM: hold the camera at one moment
FR=[int(v) for v in sel.split(',')] if ':' not in sel else list(range(*map(int,sel.split(':'))))
src=open(HERE+('/building.py' if os.path.exists(HERE+'/building.py') else '/ext.py'),encoding='utf8').read()
def cut(a,b): i=src.index(a); return src[i:src.index(b,i)] if b else src[i:]
sys.argv=['x','--','2','x','100','1']
head=src[:src.index('# ---------- land and street')]; land=cut('# ---------- land and street','# ---------- neighbours'); near=cut('# ---------- neighbours','# ---------- the building').replace("'jacaranda_tree'","'tree_small_02'").replace('block(20,-25','block(27,-27').replace('(.72,.62,.42)','(.80,.58,.24)').replace('(.6,.62,.62)','(.36,.56,.70)').replace('(.52,.6,.5)','(.36,.58,.42)').replace('(.78,.76,.7)','(.82,.72,.54)').replace('(.72,.5,.38)','(.78,.40,.26)'); bld=cut('# ---------- the building','if st in(3,4,5):  # bamboo').replace('for f in(4,5):  # steel','for f in range(6):  # steel').replace('for f in(4,5)]; q.make','for f in range(6)]; q.make'); scaf=cut('if st in(3,4,5):  # bamboo','# ---------- materials lying'); yard=cut('# ---------- materials lying','# ---------- camera')
G=globals(); exec(head,G)
import lib; lib.LEAN=True
SC.render.use_simplify=True; SC.render.simplify_subdivision_render=0; SC.cycles.texture_limit_render='1024'
LO,HI=-9e9,9e9; _box=Mesh.box; _bar=Mesh.bar
def box(s,w,h,d,x,y,z,M=None):
    if M is not None: return _box(s,w,h,d,x,y,z,M) if LO<=y+h/2<HI else s
    a,b=max(y,LO),min(y+h,HI); return _box(s,w,b-a,d,x,a,z) if b-a>.004 else s
def bar(s,a,b,r,n=8):
    if abs(a[0]-b[0])+abs(a[2]-b[2])<.35 and abs(a[1]-b[1])>.5:
        lo,hi=(a,b) if a[1]<b[1] else (b,a); p=max(lo[1],LO); q=min(hi[1],HI)
        if q-p<.01: return s
        f=lambda y:tuple(lo[i]+(hi[i]-lo[i])*(y-lo[1])/(hi[1]-lo[1]) for i in range(3)); return _bar(s,f(p),f(q),r,n)
    return _bar(s,a,b,r,n) if LO<=(a[1]+b[1])/2<HI else s
Mesh.box=box; Mesh.bar=bar
def scope(name): c=bpy.data.collections.new(name); SC.collection.children.link(c); G['COL']=lib.COL=c; return c
def wipe(c):
    for o in list(c.objects):
        d=o.data; bpy.data.objects.remove(o); 
        if d and hasattr(d,'users') and d.users==0 and isinstance(d,bpy.types.Mesh): bpy.data.meshes.remove(d)
    bpy.data.collections.remove(c)
def seg(code,s,lo=-9e9,hi=9e9,seed=4):
    G['st']=s; G['LO']=lo; G['HI']=hi; R.seed(seed+s); exec(code,G); G['LO']=-9e9; G['HI']=9e9
# standing scenery, built once
st=2; R.seed(4); C0=scope('world'); exec(land,G); exec(near,G)
pad=[o for o in C0.objects if o.name.startswith('pad')]
C1=scope('site'); seg(yard,2,seed=60)
C2=scope('handed'); seg(yard,6,seed=60); st=6; Mesh().box(2*GX,.12,2*GZ+.6,0,-.05,.3).make('pave',tex('concrete_pavers_02',1.7,sat=.35,val=1.15))
def show(c,v):
    for o in c.objects: o.hide_render=not v
S01=lambda x:max(0,min(1,x)); sm=lambda x:(lambda t:t*t*(3-2*t))(S01(x)); ph=lambda u,a,b:S01((u-a)/(b-a)); mix=lambda a,b,t:a+(b-a)*t
CREST=TOP+2.85
def build(u):
    c=scope('now'); dig=sm(ph(u,.05,.12))*(1-sm(ph(u,.17,.22))); foot=ph(u,.09,.17)
    for o in pad: o.hide_render=dig>.001
    if dig>.001:
        y=-1.65*dig; ground('pit',-PX,PX,-PZ,PZ,y,soil,.1,110); w=Mesh(); [w.box(*q) for q in((.3,.1-y,2*PZ,-PX-.13,y-.07,0),(.3,.1-y,2*PZ,PX+.13,y-.07,0),(2*PX,.1-y,.3,0,y-.07,-PZ-.13),(2*PX,.1-y,.3,0,y-.07,PZ+.13))]; w.make('pitwall',soil)
    if u<.055: seg(bld,0)
    if foot>0 and u<.24: seg(bld,1,-9,mix(-1.7,1.4,foot))
    h2=mix(0,CREST,ph(u,.18,.52)); h3=mix(0,CREST,ph(u,.27,.60)); h4=mix(0,CREST,ph(u,.38,.68)); h5=mix(0,CREST,ph(u,.48,.75)); h6=mix(CREST+.1,-.3,ph(u,.76,.92))
    if h2>0:
        for s_,a_,b_ in((2,h3,h2),(3,h4,h3),(4,h5,h4),(5,0,min(h5,h6)),(6,h6,9e9)):
            if s_==2: a_=max(0,h3)
            if b_-a_>.01: seg(bld,s_,a_ if a_>0 else -9,b_ if b_<CREST else 9e9)
        if h2<TOP-.3:
            r=Mesh(); R.seed(9)
            for x,z in P['COLUMNS']:
                for a_ in(-.1,.1):
                    for b_ in(-.16,0,.16): r.bar((x+a_,h2-.05,z+b_),(x+a_+R.uniform(-.03,.03),h2+R.uniform(.8,1.1),z+b_),.011,5)
            r.make('starter',steel)
    up=mix(0,TOP+2,ph(u,.24,.60)); top=min(up,h6+1.2 if u>.76 else 9e9)
    if top>.4 and u<.925: seg(scaf,3,-9,top,seed=20)
    return c
def camera(u):
    k=sm(ph(u,.12,.5)); a_=math.radians(mix(58,33,sm(ph(u,0,.95)))); d=mix(27,37,k); y=mix(12,7.2,k); loc=Vector((math.sin(a_)*d,-math.cos(a_)*d,y))
    q0=(Vector((-.6,1,.6))-loc).to_track_quat('-Z','Y'); q1=Euler((math.radians(90),0,a_)).to_quaternion(); cam.location=loc; cam.rotation_mode='QUATERNION'; cam.rotation_quaternion=q0.slerp(q1,k)
    p=sm(ph(u,.66,1)); cd.lens=mix(mix(31,30.5,k),25.5,p); cd.shift_x=mix(-.09,-.1,k); cd.shift_y=mix(mix(.03,.074,k),.128,p)  # pull back at the end to show the sky
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); SC.collection.objects.link(cam); SC.camera=cam; cd.clip_end=500
if MODE=='day': sky(0,1,True); SC.world.cycles.sampling_method='MANUAL'; SC.world.cycles.sample_map_resolution=1024; EXP=-.1
else:
    sky(0,.0,True); w=SC.world.node_tree.nodes['Background']; [SC.world.node_tree.links.remove(l) for l in list(w.inputs[0].links)]; w.inputs[0].default_value=(.10,.17,.36,1); w.inputs[1].default_value=.85; EXP=.95
    su=bpy.data.lights.new('s','SUN'); su.energy=.55; su.color=(1,.45,.3); su.angle=.35; so=bpy.data.objects.new('s',su); so.rotation_euler=(math.radians(82),0,math.radians(-70)); SC.collection.objects.link(so)
os.makedirs(DIR_,exist_ok=True)
JOBS=[(i,'') for i in FR]
if MODE=='day' and len(FR)>1: JOBS+=[(i,'b') for i in FR if .925<=i/(NF_-1)<.985]  # the same view with the site still uncleared, for a soft hand-over
for fi_,sf_ in JOBS:
    of_=f'{DIR_}/{fi_:03d}{sf_}.png'
    if os.path.exists(of_): continue
    tm_=fi_/(NF_-1); now_=build(tm_); fin_=tm_>=.925 and not sf_; show(C1,not fin_); show(C2,fin_); camera(tm_ if CAM is None else CAM)
    if MODE=='dusk':
        L=random.Random(8)
        def warm(name,s,c=(1,.47,.14)):
            m=plain(name,(.6,.4,.2),.8); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s; return m
        glow=[Mesh() for _ in range(3)]
        for f_ in range(1,FL+1):  # a lit room behind most of the windows
            for q in P['WALLS'][:4]:
                sg=1 if q['c']>0 else -1
                for o in q['holes']:
                    if L.random()<.24: continue
                    g=glow[L.randrange(3)]; y=f_*FH+o['v']+.02; c_=q['c']-sg*.42
                    g.box(o['w']+.5,o['h']+.2,.02,o['at'],y-.1,c_) if q['ax']=='x' else g.box(.02,o['h']+.2,o['w']+.5,c_,y-.1,o['at'])
        G['COL']=lib.COL=now_
        for g,s_ in zip(glow,(1.1,1.7,2.5)): g.make('glow',warm('glow%s'%s_,s_))
        for x,z in((-2.6,3.6),(.4,3.6),(3,4),(3,-1),(0,0)):
            l=bpy.data.lights.new('l','POINT'); l.energy=70; l.color=(1,.62,.30); l.shadow_soft_size=.3; o=bpy.data.objects.new('l',l); o.location=(x,-z,2.4); now_.objects.link(o)
        nm=bpy.data.materials.get('nglass')  # some neighbours are home too
        if nm and 'lit' not in nm:
            nm['lit']=1; n=nm.node_tree.nodes; k=nm.node_tree.links; geo=n.new('ShaderNodeNewGeometry'); gt=n.new('ShaderNodeMath'); gt.operation='LESS_THAN'; gt.inputs[1].default_value=.34; mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=2.0
            k.new(geo.outputs['Random Per Island'],gt.inputs[0]); k.new(gt.outputs[0],mu.inputs[0]); b=n['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.55,.22,1); k.new(mu.outputs[0],b.inputs['Emission Strength'])
    if MODE=='dusk':  # the panes only darken the lamps at this hour
        for o in now_.objects:
            if o.name.startswith('glass'): o.hide_render=True
    render(of_,RX,RY,SMP,EXP); wipe(now_)
