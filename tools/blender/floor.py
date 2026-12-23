import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
a=sys.argv[sys.argv.index('--')+1:]; st=int(a[0]); out=a[1]; rx=int(a[2]); ry=int(a[3]); smp=int(a[4]); azs=[float(v) for v in a[5].split(',')]
H=2.25
conc=tex('concrete_wall_007',2.6,nor=.7,val=1.1); brick=tex('brick_wall_006',1.9,nor=1,sat=1.05,val=1.05); steel=plain('rebar',(.16,.07,.04),.75,.5); screed=tex('grey_plaster',2.6,nor=.4,val=1.0)
wall=paint('iwall',(.80,.78,.73)); outw=paint('owall',(.78,.77,.73)); teal=paint('teal',(.03,.15,.18)); pink=paint('pink',(.50,.012,.085)); upvc=plain('upvc',(.85,.86,.85),.3); rail=plain('rail',(.05,.055,.06),.35,.8); chrome=plain('chrome',(.7,.7,.7),.18,1); cer=plain('ceramic',(.86,.86,.84),.12)
teak=tex('wood_floor',1.5,sat=1.05,val=.8,rough=.45); marble=tex('marble_01',2.4,(.78,.74,.66,.55),.16,.3); granite=tex('granite_tile',1.4,rough=.22,nor=.3); slate=tex('granite_tile',1.8,(.16,.2,.21,.4),.4,.5)
hx,hz=W/2,D/2
# ---- frame ----
s=Mesh(); s.box(W,.15,D,0,-.15,0).box(2.9,.13,1.15,.05,-.15,hz+.55)
for x,z in P['COLUMNS']: s.box(.3,H+(.02 if st<3 else .0),.45,x,0,z)
for k in range(9): s.box(1.32,.17,.3,-3.61,.167*k,-2.6-k*.27)
s.box(3.1,.15,.8,-2.7,1.36,-5.37)
for k in range(5): s.box(1.32,.17,.3,-1.99,1.5+.167*k,-4.76+k*.27)
s.make('frame',conc,.01)
if st<3:
    r=Mesh()
    for x,z in P['COLUMNS']:
        for i in(-.1,.1):
            for j in(-.16,0,.16): r.bar((x+i,H-.1,z+j),(x+i+R.uniform(-.02,.02),H+R.uniform(.55,.7),z+j+R.uniform(-.02,.02)),.011,6)
        r.box(.24,.012,.38,x,H+.2,z)
    r.make('starters',steel)
def pc(q,h): 
    q=dict(q); q['holes']=[dict(o,h=min(o['h'],h-o['v'])) for o in q['holes']]; return pieces(q,h)
# ---- brick ----
if st>=1:
    b=Mesh()
    for q in P['WALLS']:
        for c,L,y,h in pc(q,H): b.box(L,h,q['t']-.01,c,y,q['c']) if q['ax']=='x' else b.box(q['t']-.01,h,L,q['c'],y,c)
    b.make('brick',brick,.004)
# ---- pipes and wires: conduit on the slab, chased up the walls ----
if st==2:
    f=lambda p:(p[0],.03 if p[1]>=2.45 else min(p[1],H+.05),p[2])
    for k,(m,r_) in {'wire':(plain('conduit',(.75,.16,.015),.45),.034),'water':(plain('water',(.02,.13,.42),.35),.042),'drain':(plain('drain',(.8,.8,.77),.35),.065)}.items():
        M=Mesh()
        for run in P['RUNS'][k]:
            pts=[Vector(f(p)) for p in run]
            for u,v in zip(pts,pts[1:]):
                if (v-u).length>.02: M.bar(u,v,r_,12)
            for p in pts[1:-1]: M.box(r_*2.5,r_*2.5,r_*2.5,p.x,p.y-r_*1.25,p.z)
            if k=='wire':
                e=Vector(run[-1]); 
                if e.y<2: M.box(.12,.12,.12,e.x,e.y-.06,e.z)
        M.make(k,m,.004)
    Mesh().box(.42,.55,.1,-.95,1.25,-1.98).make('board',plain('db',(.7,.71,.7),.4),.01)
# ---- plaster and paint ----
if st>=3:
    M={'o':Mesh(),'i':Mesh(),'p':Mesh(),'t':Mesh()}; k=.018
    for n,q in enumerate(P['WALLS']):
        sg=1 if q['c']>0 else -1; ext=n<4
        for side in(-1,1):
            oc=q['c']+side*(q['t']/2+k/2-.004); t='o' if ext and side==sg else 'i'
            if n==4 and side==1: t='i'
            if n==10 and side==-1: t='t'
            for c,L,y,h in pc(q,H+.004):
                T=M['p'] if t=='o' and n==0 and c+L/2<=-1.0 else M[t]
                L2=L+(.0 if q['ax']=='x' else 0)
                T.box(L2,h,k,c,y,oc) if q['ax']=='x' else T.box(k,h,L2,oc,y,c)
        for o in q['holes']:
            if o.get('open') or o.get('door') or not ext: # reveals
                pass
            top=min(o['v']+o['h'],H)
            for e in(-1,1):
                u=o['at']+e*(o['w']/2-.004); M['i'].box(.01,top-o['v'],q['t']+k,u,o['v'],q['c']) if q['ax']=='x' else M['i'].box(q['t']+k,top-o['v'],.01,q['c'],o['v'],u)
            if o['v']>.1: M['i'].box(o['w'],.012,q['t']+k,o['at'],o['v'],q['c']) if q['ax']=='x' else M['i'].box(q['t']+k,.012,o['w'],q['c'],o['v'],o['at'])
    M['o'].box(.02,H+.004,.6,hx+.006,0,hz-.2) if False else None
    M['o'].make('ow',outw); M['i'].make('iw',wall); M['p'].make('pw',pink); M['t'].make('tw',teal)
    c=Mesh()
    for x,z in P['COLUMNS']: c.box(.33,H+.004,.48,x,0,z)
    c.make('cols',wall,.004)
    if st==3: Mesh().box(W-.3,.02,D-.3,0,0,0).make('screed',screed)
# ---- floors, doors, windows, furniture ----
if st>=4:
    rm={r['id']:r for r in P['ROOMS']}
    def fl(i,m,y=.022): r=rm[i]; Mesh().box(r['w'],y,r['d'],(r['x0']+r['x1'])/2,0,(r['z0']+r['z1'])/2).make('fl_'+i,m)
    Mesh().box(W-.4,.02,D-.4,0,0,0).make('base',marble)
    for i in('bed1','bed2','study'): fl(i,teak,.026)
    for i in('bath1','bath2'): fl(i,slate,.026)
    t=Mesh()
    for k in range(9): t.box(1.32,.025,.31,-3.61,.17+.167*k,-2.6-k*.27)
    t.box(3.1,.025,.8,-2.7,1.51,-5.37)
    for k in range(5): t.box(1.32,.025,.31,-1.99,1.67+.167*k,-4.76+k*.27)
    t.make('treads',granite,.004); Mesh().box(2.8,.02,1.05,.05,-.02,hz+.52).make('bfloor',slate)
    gl=Mesh();fr=Mesh();dr=Mesh();hd=Mesh();cu=Mesh();rl=Mesh();sill=Mesh()
    for n,q in enumerate(P['WALLS']):
        X=q['ax']=='x'; sg=1 if q['c']>0 else -1
        def B(M,a_,h_,d_,u,y,o_): M.box(a_,h_,d_,u,y,q['c']+o_) if X else M.box(d_,h_,a_,q['c']+o_,y,u)
        for o in q['holes']:
            u,w,v=o['at'],o['w'],o['v']; top=min(v+o['h'],H-.01); h=top-v
            if n<4:
                B(gl,w-.06,h,.012,u,v,.02*sg); [B(fr,.06,h,.07,u+e*(w/2-.03),v,.02*sg) for e in(-1,0,1)]; B(fr,w,.06,.07,u,v,.02*sg); B(fr,w,.06,.07,u,top-.06,.02*sg)
                if v>.5: B(sill,w+.1,.03,.34,u,v-.02,0)
                if n!=1 or w>1:
                    for e in(-1,1): [B(cu,.06,H-.25,.05+.05*(j%2),u+e*(w/2+.12-j*.06),.2,-sg*.22) for j in range(int(w*.32/.06)+2)]
            elif o.get('door'):
                sd,hg=o['swing']; p=u-hg*(w/2-.03); 
                for e in(-1,1): B(fr if False else dr,.05,h,q['t']+.05,u+e*(w/2-.025),0,0)
                M=dr; B(M,.04,h-.05,w-.08,p,.01,sd*(w-.08)/2+sd*q['t']/2); B(hd,.14,.02,.02,p,1,sd*(w-.1)); 
    gl.make('glass',glass()); fr.make('uf',upvc,.004); dr.make('doors',tex('wood_floor',2.2,sat=.95,val=.62,rough=.4),.004); hd.make('handles',chrome); cu.make('curt',plain('linen',(.62,.57,.48),.95)); sill.make('sills',granite,.004)
    rl.box(2.86,.05,.05,.05,1,hz+1.08); [rl.box(.016,1,.016,-1.36+k*.1085,0,hz+1.08) for k in range(27)]
    for x in(-1.37,1.47): rl.box(.05,.05,1.05,x,1,hz+.57); [rl.box(.016,1,.016,x,0,hz+.1+k*.11) for k in range(9)]
    for a_,b_ in(((-2.93,1.05,-2.6),(-2.93,2.4,-4.8)),): rl.bar(a_,b_,.022,10)
    [rl.bar((-2.93,.167*k+.17,-2.6-k*.27),(-2.93,.167*k+1.05,-2.6-k*.27),.009,6) for k in range(9)]
    rl.make('rails',rail)
    # Pascal Editor models (MIT) for the bed, toilet, basin, desk and hob
    _p={}
    def pas(name,x,z,y,rot,size,axis='w',mat=None):
        if name not in _p:
            have=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{ROOT}/items/{name}.glb'); new=[o for o in bpy.data.objects if o not in have]; bpy.context.view_layer.update()
            pts=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box]; lo=[min(p[i] for p in pts) for i in range(3)]; hi=[max(p[i] for p in pts) for i in range(3)]
            c=bpy.data.collections.new(name); [ (c.objects.link(o),COL.objects.unlink(o)) for o in new if o.name in COL.objects]
            for o in new:
                if o.type=='MESH':
                    b=o.modifiers.new('b','BEVEL'); b.width=.012; b.segments=3; b.limit_method='ANGLE'
                    if mat: o.data.materials.clear(); o.data.materials.append(mat)
            c.instance_offset=((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]); _p[name]=(c,[h-l for l,h in zip(lo,hi)])
        c,d=_p[name]; e=bpy.data.objects.new(name,None); e.instance_type='COLLECTION'; e.instance_collection=c; COL.objects.link(e); sc=size/d[0 if axis=='w' else 2]; e.scale=(sc,)*3; e.location=(x,-z,y); e.rotation_euler=(0,0,math.radians(rot))
    def soft(w,h,d,x,y,z,mat,r=.05,sub=2,rot=0):
        o=Mesh().box(w,h,d,0,0,0).make('soft',mat); o.location=(x,-z,y); o.rotation_euler=(0,0,math.radians(rot)); b=o.modifiers.new('b','BEVEL'); b.width=min(r,h/2.1); b.segments=6
        for p in o.data.polygons: p.use_smooth=True
        return o
    linen=plain('white linen',(.8,.79,.75),.95); wool=plain('wool',(.42,.38,.32),1); tealf=plain('tealf',(.03,.16,.19),.95); pinkf=plain('pinkf',(.42,.03,.09),.95); oak=tex('wood_floor',1.1,sat=1,val=.7,rough=.4)
    rug=plain('rug',(.05,.17,.19),1)
    def bed(x,z,w,flip,throw):
        s_=-1 if flip else 1; hb=z-s_*1.0
        soft(w+.1,.28,2.02,x,.05,z,oak,.02); soft(w+.16,1.0,.07,x,.05,hb-s_*.02,oak,.02); soft(w,.22,1.95,x,.32,z+s_*.02,linen,.08); soft(w+.05,.1,1.25,x,.47,z+s_*.36,linen,.05); soft(w+.07,.07,.5,x,.53,z+s_*.62,throw,.035)
        for e in(-1,1): soft(w/2-.12,.16,.42,x+e*w/4,.52,z-s_*.72,linen,.08,rot=e*2); soft(.42,.13,.3,x+e*w/5,.62,z-s_*.45,throw,.06,rot=e*5)
    bed(3.28,-4.75,1.7,False,tealf); bed(3.35,4.7,1.5,True,pinkf)
    teakl=tex('wood_floor',1.3,sat=.95,val=1.25,rough=.4)
    def ward(x,z,w,d,ax):
        soft(w,2.1,d,x,.03,z,oak,.008); n=3; g=Mesh()
        for k in range(1,n): g.box(.008,2.02,.004,x-w/2+w*k/n,.06,z+d/2+.001) if ax=='z' else g.box(.004,2.02,.008,x+w/2+.001,.06,z-d/2+d*k/n)
        g.make('gap',plain('gap',(.01,.008,.006),1))
    ward(.82,-4.7,.55,1.9,'x'); ward(2.75,2.55,1.4,.5,'z')
    for x,z in((2.15,-5.5),(4.05,-5.5) if False else (2.15,-5.5)): soft(.42,.45,.4,x,.03,z,oak,.01)
    soft(2.0,.02,2.6,-.35,.022,3.45,rug,.008); soft(1.3,.02,2.0,2.3,.026,-3.9,wool,.008) if False else None
    put('sofa_03',-1.62,3.4,.022,90,size=2.0); put('modern_coffee_table_01',-.25,3.4,.04,90,size=1.05); put('modern_wooden_cabinet',1.42,4.7,.022,-90,size=1.6); soft(.05,.72,1.25,1.6,.85,4.7,plain('screen',(.008,.009,.01),.12),.01)
    put('potted_plant_01',-1.8,5.35,.022,20,h=1.0) if False else None
    put('potted_plant_02',1.35,3.65,.022,30,h=.62); put('potted_plant_01',1.2,hz+.7,0,0,h=.95); put('potted_plant_02',-1.0,hz+.8,0,70,h=.5)
    put('modern_arm_chair_01',.55,2.55,.022,-20,size=.75)
    soft(.95,.05,1.75,3,.72,0,teakl,.015); [soft(.07,.7,.07,3+i*.38,.022,j*.75,oak,.008) for i in(-1,1) for j in(-1,1)]
    for z in(-.45,.45): put('dining_chair_02',2.3,z,.022,90,h=.95); put('dining_chair_02',3.72,z,.022,-90,h=.95)
    soft(.34,.06,.34,3,.77,0,cer,.03); 
    # kitchen
    cab=plain('cab',(.60,.58,.52),.35); 
    soft(.58,.82,2.85,-3.97,.022,-.5,cab,.006); soft(1.2,.82,.55,-3.0,.022,-1.72,cab,.006); soft(.64,.04,2.9,-3.945,.845,-.5,granite,.006); soft(1.25,.04,.6,-3.0,.845,-1.7,granite,.006)
    g=Mesh(); [g.box(.004,.78,.008,-3.678,.04,-1.4+k*.475) for k in range(5)]; g.make('gap2',plain('gap',(.01,.008,.006),1))
    soft(.4,.012,.7,-3.95,.882,-.6,chrome,.005); soft(.34,.01,.3,-3.95,.89,-.75,plain('basin',(.12,.12,.12),.3,1),.004); soft(.34,.01,.28,-3.95,.89,-.43,plain('basin',(.12,.12,.12),.3,1),.004); Mesh().bar((-4.15,.88,-.6),(-4.15,1.12,-.6),.014,10).bar((-4.15,1.12,-.6),(-3.98,1.12,-.6),.012,10).make('tap',chrome,smooth=True)
    soft(.62,.02,.46,-2.95,.885,-1.72,plain('hobglass',(.008,.008,.009),.08),.006); r=Mesh(); [r.bar((-2.95+i*.16,.905,-1.72),(-2.95+i*.16,.93,-1.72),.07,18) for i in(-1,1)]; r.make('burn',rail)
    soft(.6,1.7,.6,-3.95,.022,.68,plain('fridge',(.5,.51,.52),.3,.8),.015)
    # study
    pas('desk',-3.93,2.75,.026,90,1.4); pas('office-chair',-3.2,2.75,.026,-80,.6); 
    lap=soft(.24,.015,.33,-3.9,.735,2.7,plain('lap',(.4,.41,.42),.3,.9),.004)
    # bathrooms
    pas('toilet',-3.9,4.8,.026,90,.38); pas('toilet',-.3,-5.41,.026,0,.38); pas('wall-sink',-2.9,5.55,.38,180,.55); pas('wall-sink',-.82,-4.2,.38,90,.5)
    g=Mesh(); g.box(.012,1.95,.9,-3.0,.026,4.63) if False else None; g.box(1.46,1.95,.012,-.3,.026,-3.55) if False else None
    m=soft(.02,.75,.5,-1.02,1.15,-4.2,plain('mirror',(.8,.82,.82),.02,1),.004)
# ---- plain surface that only catches the shadow ----
g=Mesh().box(120,.02,120,0,-.6,0).make('catch',plain('catchm',(.7,.73,.72),.9)); g.is_shadow_catcher=True
if st<9: Mesh().box(W-.6,.45,D-.6,0,-.6,0).make('plinth',plain('plinth',(.25,.27,.27),.9))
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); COL.objects.link(cam); SC.camera=cam; cd.lens=84; cd.clip_end=300
sky(-60,1.0,True); al=bpy.data.lights.new('fill','AREA'); al.size=16; al.energy=5200; al.color=(1,.97,.93); lo=bpy.data.objects.new('fill',al); lo.location=(-3,-3,17); COL.objects.link(lo)
for n,az in enumerate(azs):
    a_=math.radians(az); el=math.radians(52); dist=42 if rx>=ry else 42; T=Vector((0,0,.7)); cam.location=T+Vector((math.sin(a_)*math.cos(el),-math.cos(a_)*math.cos(el),math.sin(el)))*dist; cam.rotation_euler=(T-cam.location).to_track_quat('-Z','Y').to_euler()
    render(out.replace('#',f'{n:02d}'),rx,ry,smp,.2)
