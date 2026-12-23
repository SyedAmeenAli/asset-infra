import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
a=sys.argv[sys.argv.index('--')+1:]; st=int(a[0]); out=a[1]; res=int(a[2]); smp=int(a[3]); az=float(a[4]) if len(a)>4 else 36; rot=float(a[5]) if len(a)>5 else 0
conc=tex('concrete_wall_007',2.6,nor=.7,val=1.05); soil=tex('red_laterite_soil_stones',2.6,val=1.5,sat=.95,nor=1); brick=tex('brick_wall_006',1.9,nor=1,sat=1.05); plast=tex('grey_plaster',2.4,nor=.5,val=.95); steel=plain('rebar',(.16,.07,.04),.75,.5); bamboo=plain('bamboo',(.42,.27,.12),.6)
white=paint('white',(.76,.75,.71)); primer=paint('primer',(.74,.73,.7),.9); pink=paint('pink',(.50,.012,.085)); brown=paint('brown',(.12,.032,.012)); upvc=plain('upvc',(.85,.86,.85),.3); rail=plain('rail',(.05,.055,.06),.35,.8); lime=plain('lime',(.88,.87,.83),1)
hx,hz=W/2,D/2; GX,GZ=8.7,10.4; PX,PZ=5.7,7.2
# ---------- land and street ----------
def ground(name,x0,x1,z0,z1,y,mat,amp=0,cuts=60):
    import bmesh; from mathutils import noise
    me=bpy.data.meshes.new(name); bm=bmesh.new(); nx=max(1,int((x1-x0)*cuts/20)); nz=max(1,int((z1-z0)*cuts/20)); g=[[bm.verts.new((x0+(x1-x0)*i/nx,-(z0+(z1-z0)*j/nz),y+(noise.fractal(Vector((x0+(x1-x0)*i/nx,z0+(z1-z0)*j/nz,3))*.55,.8,2,5)*amp if amp and 0<i<nx and 0<j<nz else 0))) for j in range(nz+1)] for i in range(nx+1)]
    for i in range(nx):
        for j in range(nz): bm.faces.new((g[i][j],g[i][j+1],g[i+1][j+1],g[i+1][j]))
    bm.to_mesh(me); bm.free(); me.materials.append(mat); o=bpy.data.objects.new(name,me); COL.objects.link(o); [setattr(p,'use_smooth',True) for p in me.polygons]; return o
ground('far',-120,120,-120,-GZ+1,-.06,soil,.15,14); ground('l',-120,-GX+1,-GZ,GZ+.6,-.04,soil,.12,30); ground('r',GX-1,120,-GZ,GZ+.6,-.04,soil,.12,30); ground('road',-120,120,GZ+1.9,GZ+9,-.12,tex('asphalt_02',4,val=1.1)); ground('near',-120,120,GZ+9,70,-.05,soil,.15,14)
Mesh().box(240,.14,1.3,0,-.12,GZ+1.25).make('walk',tex('concrete_pavers_02',1.6,sat=.4,val=1.1),.01)
if st<6:
    for r in((-GX,GX,-GZ,-PZ),(-GX,GX,PZ,GZ+.6),(-GX,-PX,-PZ,PZ),(PX,GX,-PZ,PZ)): ground('p',*r,0,soil,.09,90)
    if st==1:
        ground('pit',-PX,PX,-PZ,PZ,-1.65,soil,.12,110)
        w=Mesh(); w.box(.3,1.75,2*PZ,-PX-.13,-1.72,0).box(.3,1.75,2*PZ,PX+.13,-1.72,0).box(2*PX,1.75,.3,0,-1.72,-PZ-.13).box(2*PX,1.75,.3,0,-1.72,PZ+.13); w.make('pitwall',soil)
    else: ground('pad',-PX,PX,-PZ,PZ,0,soil,.05,90)
else: Mesh().box(2*GX,.12,2*GZ+.6,0,-.08,.3).make('pave',tex('concrete_pavers_02',1.7,sat=.35,val=1.15),.0)
# ---------- neighbours: plain Hyderabad apartment blocks ----------
def block(x,z,w,d,fl,c,rotd=0,seed=1):
    r=random.Random(seed); body=Mesh(); gl=Mesh(); fr=Mesh(); sh=Mesh(); h=fl*3+.4; e=bpy.data.objects.new('n',None); COL.objects.link(e); e.location=(x,-z,0); e.rotation_euler=(0,0,math.radians(rotd))
    body.box(w,h,d,0,0,0); [body.box(*q) for q in((w+.1,.9,.2,0,h,d/2),(w+.1,.9,.2,0,h,-d/2),(.2,.9,d,w/2,h,0),(.2,.9,d,-w/2,h,0),(3,2.4,3.5,-w/5,h,-d/5))]
    for f in range(fl):
        for side,L in((0,w),(1,d),(2,w),(3,d)):
            n=max(2,int(L/3)); 
            for i in range(n):
                u=-L/2+(i+.5)*L/n; big=r.random()<.3; ww=1.9 if big else 1.25; wh=1.3; y=f*3+(1.2)
                def B(M,a,b,c_,u_,y_,o_):
                    if side==0:M.box(a,b,c_,u_,y_,d/2+o_)
                    elif side==2:M.box(a,b,c_,u_,y_,-d/2-o_)
                    elif side==1:M.box(c_,b,a,w/2+o_,y_,u_)
                    else:M.box(c_,b,a,-w/2-o_,y_,u_)
                B(gl,ww,wh,.02,u,y,.012); B(fr,ww+.12,.07,.06,u,y-.04,.02);B(fr,ww+.12,.07,.06,u,y+wh,.02);B(fr,.06,wh,.06,u,y,.02);B(fr,.06,wh,.06,u-ww/2,y,.02);B(fr,.06,wh,.06,u+ww/2,y,.02); B(sh,ww+.5,.09,.5,u,y+wh+.12,.25)
                if big and f>0: B(sh,ww+.9,.12,1.1,u,f*3+.02,.55); B(sh,ww+.9,.95,.1,u,f*3+.1,1.05)
    for M,m,b in((body,c,.02),(gl,plain('nglass',(.03,.045,.05),.06),0),(fr,upvc,0),(sh,c,.01)):
        o=M.make('n',m,b); o.parent=e
    t=Mesh().bar((w/4,h+.5,-d/4),(w/4,h+2,-d/4),.7,20).make('tank',plain('tank',(.02,.02,.022),.5),smooth=False); t.parent=e
cream=paint('ncream',(.72,.62,.42)); grey=paint('ngrey',(.6,.62,.62)); sage=paint('nsage',(.52,.6,.5)); off=paint('noff',(.78,.76,.7)); peach=paint('npeach',(.72,.5,.38))
block(-19,-4,11,13,4,cream,0,3); block(-35,-2,12,14,5,off,3,5); block(-22,-27,14,12,5,grey,-4,8); block(2,-31,13,12,4,peach,2,11); block(20,-25,12,13,5,off,0,14); block(-50,-20,14,14,6,sage,0,17); block(-6,-52,16,12,6,off,0,19); block(35,-40,14,14,6,cream,5,23); block(-36,-52,16,14,6,cream,0,29); block(19,-1,10,12,3,sage,0,31) if False else None
# poles and wires along the road
pm=plain('pole',(.35,.34,.32),.9); wm=plain('wire',(.01,.01,.01),.6); w=Mesh(); c=Mesh(); px=[-80,-52,-15.5]
for x in px: c.bar((x,-.1,GZ+1.6),(x,8.2,GZ+1.6),.13,10); c.box(1.5,.1,.1,x,7.7,GZ+1.6)
for p,q in zip(px,px[1:]):
    for o in(-.6,0,.6):
        pts=[(p+(q-p)*t/14,7.85-1.1*math.sin(math.pi*t/14),GZ+1.6+o*.2+o*.05) for t in range(15)]
        for u,v in zip(pts,pts[1:]): w.bar(u,v,.014,4)
c.make('poles',pm); w.make('wires',wm)
for x,z,h,r,n in((-12.2,GZ-2.2,7.5,20,'tree_small_02'),(-12.5,-13,8.5,90,'tree_small_02'),(12.6,-11,9,200,'tree_small_02'),(-27,8.5,8,140,'tree_small_02'),(15,-17,8,40,'tree_small_02'),(-10,-19,10,10,'jacaranda_tree'),(-43,4,9,60,'jacaranda_tree'),(28,-14,9,120,'jacaranda_tree')): put(n,x,z,0,r,h=h)
for i in range(26):
    x=R.uniform(-45,30); z=R.choice([R.uniform(-22,-GZ-1),R.uniform(4,GZ)]); 
    if abs(x)<GX+1.2 and z>-GZ-1: continue
    if -26<x<-12.5 and -11<z<3: continue
    put('shrub_04',x,z,-.05,R.uniform(0,360),h=R.uniform(.5,1.3),parts=R.randrange(4))
st_=Mesh()
for i in range(420):
    x=R.uniform(-30,30); z=R.uniform(-26,GZ+.3)
    if abs(x)<GX+.3 and z>-GZ-.3 and (st==6 or (abs(x)<6.2 and abs(z)<7.6)): continue
    q=R.uniform(.04,.16)*(1.7 if R.random()<.08 else 1); st_.box(q,q*.6,q*.8,x,-.03,z,Euler((R.uniform(-.5,.5),R.uniform(0,6),R.uniform(-.5,.5))).to_matrix())
st_.make('stones',tex('concrete_wall_007',1.2,(.35,.2,.13,.45),.95),.02)
for i in range(34):
    x=R.uniform(GX+.8,27); z=R.uniform(-13,GZ+.2)
    put('shrub_04',x,z,-.05,R.uniform(0,360),h=R.uniform(.35,1.0),parts=R.randrange(4))
put('tree_small_02',16.5,1.5,-.05,75,h=6.4)
# ---------- the building ----------
cols=P['COLUMNS']; B0=.42
if st==0:  # setting out: lime powder lines, pegs and string
    m=Mesh()
    for q in P['WALLS']:
        for s in(-1,1):
            c0=q['c']+s*.2; L=q['b']-q['a']+.4; mid=(q['a']+q['b'])/2
            m.box(L,.02,.075,mid,.035,c0) if q['ax']=='x' else m.box(.075,.02,L,c0,.035,mid)
    for x,z in cols: m.box(1.5,.02,.07,x,.037,z-.75).box(1.5,.02,.07,x,.037,z+.75).box(.07,.02,1.5,x-.75,.037,z).box(.07,.02,1.5,x+.75,.037,z)
    m.make('lime',lime); g=Mesh(); s=Mesh()
    for x in(-hx-.8,hx+.8):
        for z in(-hz-.8,-1.9,1.9,hz+.8): g.box(.06,.75,.06,x,-.1,z)
        s.bar((x,.55,-hz-.8),(x,.55,hz+.8),.008,5)
    for z in(-hz-.8,-1.9,1.9,hz+.8): s.bar((-hx-.8,.55,z),(hx+.8,.55,z),.008,5)
    g.make('pegs',plain('wood',(.36,.22,.12),.8)); s.make('string',plain('string',(.9,.85,.3),.8))
if st==1:
    f=Mesh(); r=Mesh()
    for x,z in cols:
        f.box(1.9,.1,1.9,x,-1.68,z).box(1.6,.32,1.6,x,-1.6,z).box(.95,.32,1.05,x,-1.28,z).box(.36,.5,.5,x,-.98,z)
        for a_ in(-.12,.12):
            for b_ in(-.18,0,.18): r.bar((x+a_,-1,z+b_),(x+a_+R.uniform(-.02,.02),1.25+R.uniform(-.1,.1),z+b_),.011,6)
        for k in range(7): y=-.4+k*.2; [r.bar(p,q,.006,4) for p,q in(((x-.13,y,z-.2),(x+.13,y,z-.2)),((x-.13,y,z+.2),(x+.13,y,z+.2)),((x-.13,y,z-.2),(x-.13,y,z+.2)),((x+.13,y,z-.2),(x+.13,y,z+.2)))]
    f.make('footings',conc,.015); r.make('steel',steel)
if st>=2:
    s=Mesh(); fin=st>=5; done=st==6
    for x,z in cols: s.box(.3,TOP,.45,x,0,z)
    for f in range(1,FL+2):
        y=f*FH; s.box(W-.02,.15,D-.02,0,y-.15,0)
        for x in(-4.2,0,4.2): s.box(.23,B0,D-.05,x+(-.17 if x>0 else .17 if x<0 else 0),y-B0,0)
        for z in(-5.65,-1.9,1.9,5.65): s.box(W-.05,B0,.23,0,y-B0,z+(-.225 if z>5 else .225 if z<-5 else 0))
        if f<=FL: s.box(2.9,.13,1.15,.05,y-.15,hz+.55)
        for k in range(9): s.box(1.32,.17,.3,-3.61,y-FH+.167*k,-2.6-k*.27); s.box(1.32,.17,.3,-1.99,y-FH+1.5+.167*k,-4.76+k*.27)
    for x in(-4,-1.2):
        for z in(-5.3,-1.6): s.box(.23,2.6,.23,x,TOP,z)
    s.box(3.3,.15,4.2,-2.6,TOP+2.6,-3.45); s.make('frame',conc if st<4 else (plast if st==4 else primer if st==5 else white),.012)
    if st==2:
        r=Mesh(); p=Mesh()
        for x,z in cols:
            for a_ in(-.1,.1):
                for b_ in(-.16,0,.16): r.bar((x+a_,TOP-.1,z+b_),(x+a_+R.uniform(-.03,.03),TOP+R.uniform(.75,1),z+b_+R.uniform(-.03,.03)),.011,5)
        r.make('starter',steel)
        for f in(4,5):  # steel props and ply still under the newest slabs
            for x in(-3.2,-2.1,-1,1,2.1,3.2):
                for z in(-4.8,-3.7,-2.8,-.9,0,.9,2.8,3.8,4.8): p.bar((x,f*FH,z),(x,(f+1)*FH-.2,z),.03,8)
        p.make('props',plain('prop',(.32,.13,.05),.6,.4)); q=Mesh(); [q.box(W-.6,.03,D-.6,0,(f+1)*FH-.185,0) for f in(4,5)]; q.make('ply',plain('ply',(.36,.22,.1),.7))
if st>=3:
    outer=P['WALLS'][:4]; b=Mesh(); strip=Mesh(); skin=st>=4; H=FH if skin else FH-B0; ex=.02 if skin else 0
    wallm=brick if st==3 else plast if st==4 else primer if st==5 else white
    for f in range(1,FL+1):
        for i,q in enumerate(outer):
            sg=1 if q['c']>0 else -1; t=q['t']; ho=q['holes']; q2=dict(q); 
            if q['ax']=='z': q2.update(a=-hz+.21,b=hz-.21)
            if skin: ho=[dict(o_,v=o_['v'],h=o_['h']) for o_ in ho]; q2['holes']=ho
            P_=[]
            for c_,L,y,h in pieces(q2,H-(0 if not skin else B0)):
                if st==6 and i==0 and c_-L/2<-2.2<c_+L/2: P_+=[((c_-L/2-2.2)/2,-2.2-c_+L/2,y,h),((c_+L/2-2.2)/2,c_+L/2+2.2,y,h)]
                else: P_.append((c_,L,y,h))
            for c_,L,y,h in P_:
                tgt=strip if(st==6 and i==0 and c_+L/2<=-2.0) else b
                if q['ax']=='x': tgt.box(L,h,t,c_,f*FH+y,q['c']+sg*ex)
                else: b.box(t,h,L,q['c']+sg*ex,f*FH+y,c_)
            if skin:
                if q['ax']=='x':
                    if i==0 and st==6: strip.box(2.3,B0,t,-hx+1.15,(f+1)*FH-B0,q['c']+sg*ex); b.box(W-2.3,B0,t,1.15,(f+1)*FH-B0,q['c']+sg*ex)
                    else: b.box(W,B0,t,0,(f+1)*FH-B0,q['c']+sg*ex)
                else: b.box(t,B0,D-.42,q['c']+sg*ex,(f+1)*FH-B0,0)
    if skin: b.box(W+.04,.45,.2,0,FH-.42,hz-.08).box(W+.04,.45,.2,0,FH-.42,-hz+.08).box(.2,.45,D-.36,hx-.08,FH-.42,0).box(.2,.45,D-.36,-hx+.08,FH-.42,0)
    # roof parapet, stair room, ground-floor core
    b.box(W+.04,1,.2,0,TOP,hz-.08).box(W+.04,1,.2,0,TOP,-hz+.08).box(.2,1,D-.36,hx-.08,TOP,0).box(.2,1,D-.36,-hx+.08,TOP,0).box(3,2.6,.2,-2.6,TOP,-1.6).box(3,2.6,.2,-2.6,TOP,-5.3).box(.2,2.6,3.8,-1.15,TOP,-3.45).box(.2,2.6,3.8,-4.05,TOP,-3.45).box(3.2,FH-.15,.2,-2.75,0,-2.1).box(.2,FH-.15,3.8,-1.15,0,-4)
    b.make('walls',wallm,.006)
    if strip.v: strip.make('strip',pink,.006)
    if st==6:
        d=Mesh(); bp=Mesh(); pk=Mesh()
        for f in range(1,FL+1):
            y=f*FH; zf=hz+.045
            for(x0,y0,x1,y1)in((-4.45,.12,-2.25,.72),(-4.45,2.1,-2.25,2.85),(-4.45,2.85,-2.25,2.15),(-4.45,.75,-3.82,.1)):
                L=math.hypot(x1-x0,y1-y0); d.box(L,.075,.03,(x0+x1)/2,y+(y0+y1)/2-.0375,zf,Matrix.Rotation(math.atan2(y1-y0,x1-x0),3,'Z'))
            if f%2: bp.box(.62,1.95,.08,1.95,y+.45,hz+.05)
            if f%2==0: pk.box(.15,FH-.12,1.2,-1.47,y-.12,hz+.62).box(.15,FH-.12,1.2,1.57,y-.12,hz+.62).box(3.19,.15,1.2,.05,y+FH-.32,hz+.62)
        d.make('lines',white,.004); bp.make('panel',brown,.01); pk.make('pinkframe',pink,.012)
if st>=4:
    ch=Mesh(); gl=Mesh(); fr=Mesh(); rl=Mesh(); cu=Mesh(); dr=Mesh(); inn=Mesh()
    for f in range(1,FL+1):
        for i,q in enumerate(P['WALLS'][:4]):
            sg=1 if q['c']>0 else -1; ax=q['ax']; pl=q['c']+sg*(q['t']/2+.02)
            def B(M,a_,h_,d_,u,y,o_): M.box(a_,h_,d_,u,y,pl+sg*o_) if ax=='x' else M.box(d_,h_,a_,pl+sg*o_,y,u)
            for o_ in q['holes']:
                y=f*FH+o_['v']; ww,hh,u=o_['w'],o_['h'],o_['at']
                if o_['v']>.5: B(ch,ww+.45,.08,.5,u,y+hh+.05,.25)
                if o_['v']>.5: B(ch,ww+.12,.05,.3,u,y-.05,-.08)
                if st<5: continue
                B(gl,ww-.04,hh-.04,.012,u,y+.02,-.1)
                for s_ in(-1,1): B(fr,.06,hh,.07,u+s_*(ww/2-.03),y,-.1)
                B(fr,ww,.06,.07,u,y,-.1); B(fr,ww,.06,.07,u,y+hh-.06,-.1); B(fr,.055,hh,.05,u,y,-.085)
                if not o_.get('door') and hh>.9 and i!=2: [B(rl,ww-.1,.018,.018,u,y+k*.17+.12,-.04) for k in range(int(hh/.17))]
                if st==6:
                    k=R.random(); 
                    if k<.75: s_=R.choice((-1,1)); [B(cu,.05,hh+.25,.05+.05*(j%2),u+s_*(ww/2-.04-j*.055),y-.1,-.3) for j in range(int(ww*(.35+.4*R.random())/.055))]
        if st>=5:
            y=f*FH; zf=hz+1.08; rl.box(2.86,.05,.05,.05,y+1,zf).box(2.86,.03,.03,.05,y+.12,zf); [rl.box(.016,.9,.016,-1.36+k*.1085,y+.12,zf) for k in range(27)]
            for x in(-1.37,1.47): rl.box(.05,.05,1.05,x,y+1,hz+.57); [rl.box(.016,.9,.016,x,y+.12,hz+.1+k*.11) for k in range(9)]
    ch.make('chajja',plast if st==4 else primer if st==5 else white,.006); fr.make('frames',upvc,.004); gl.make('glass',glass()); rl.make('rails',rail); cu.make('curtain',plain('curtain',(.72,.68,.6),.9))
    if st>=5:  # rooms behind the glass
        for f in range(1,FL+1): inn.box(.1,2.6,5,1.7,f*FH,3.4).box(4.5,2.6,.1,2.2,f*FH,2.2).box(4.5,2.6,.1,2.2,f*FH,-2.1).box(.1,2.6,7,-2.2,f*FH,2)
        inn.make('inner',paint('inner',(.8,.77,.7)))
    pp=Mesh()
    for z in(-1.35,2.3,2.05): pp.bar((hx+.14,.1,z),(hx+.14,TOP+.4,z),.055,14)
    pp.make('pipes',plain('pvc',(.78,.78,.75),.35),smooth=True)
if st in(3,4,5):  # bamboo scaffolding, tied and slightly crooked
    s=Mesh(); j=lambda k=.06:R.uniform(-k,k); lim={3:TOP+1.5,4:TOP+1.5,5:FH*4}[st]
    for off in(.45,1.5):
        for i in range(7): x=-4.9+i*1.72; s.bar((x+j(),-.1,hz+.75+off),(x+j(.12),lim+j(.5),hz+.75+off+j()),.042,8)
        for i in range(8): z=-6.3+i*1.8; s.bar((hx+off,-.1,z+j()),(hx+off+j(),lim+j(.5),z+j(.12)),.042,8)
        y=1.9
        while y<lim: s.bar((-5.3,y+j(),hz+.75+off+.05),(6,y+j(),hz+.75+off+.05),.036,8); s.bar((hx+off+.05,y+j(),-6.8),(hx+off+.05,y+j(),7.3),.036,8); y+=1.85
    y=1.95; pk=Mesh()
    while y<lim-1:
        for i in range(7): s.bar((-4.9+i*1.72,y,hz+.95),(-4.9+i*1.72+j(),y,hz+2.35),.03,6)
        for i in range(8): s.bar((hx+.25,y,-6.3+i*1.8),(hx+1.6,y,-6.3+i*1.8+j()),.03,6)
        pk.box(R.uniform(3,5),.035,.24,R.uniform(-2.5,2.5),y+.05,hz+1.6); pk.box(.24,.035,R.uniform(3,5),hx+1.1,y+.05,R.uniform(-3,3)); y+=1.85
    s.make('scaffold',bamboo,smooth=True); pk.make('planks',plain('plank',(.3,.2,.12),.85))
# ---------- materials lying on site ----------
if st<6:
    def heap(x,z,r,h,mat,seed):
        import bmesh; from mathutils import noise
        me=bpy.data.meshes.new('heap'); bm=bmesh.new(); N=48; rings=[[bm.verts.new((x+math.cos(t*math.tau/N)*r*k/14*(1+.08*math.sin(t*.7+seed)),-z+math.sin(t*math.tau/N)*r*k/14,-.05+h*(1-(k/14)**1.15)+noise.noise(Vector((math.cos(t*math.tau/N)*k*.35,math.sin(t*math.tau/N)*k*.35,seed)))*.13*(1-k/16))) for t in range(N)] for k in range(15)]
        for p,q in zip(rings,rings[1:]):
            for t in range(N): bm.faces.new((p[t],q[t],q[(t+1)%N],p[(t+1)%N]))
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.001); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.materials.append(mat); o=bpy.data.objects.new('heap',me); COL.objects.link(o); [setattr(p,'use_smooth',True) for p in me.polygons]
    heap(-6.4,8.6,1.7,1.15,tex('damp_sand',1.3,val=1.5,sat=.75),2)
    if st==1: heap(7.2,8.5,1.5,1.3,soil,5); heap(-7.3,3.6,1.3,1.2,soil,9)
    bk=Mesh()
    for l_ in range(9):
        for i in range(8):
            for k in range(5):
                if l_>6 and R.random()<.3: continue
                bk.box(.225,.07,.105,-3.6+i*.235+R.uniform(-.008,.008),.01+l_*.075,8.6+k*.115+R.uniform(-.006,.006))
    for i in range(16): bk.box(.225,.07,.105,-1.5+R.uniform(-.5,1.1),.01,8.8+R.uniform(-.6,.7),Matrix.Rotation(R.uniform(0,3),3,'Y'))
    bk.make('bricks',tex('brick_wall_006',.9,(.42,.13,.06,.75),.9,.6),.006)
    for l_ in range(4):
        for i in range(3): put('cement_bag',1.2+i*.52+R.uniform(-.03,.03),8.9+R.uniform(-.03,.03),.02+l_*.13,R.uniform(-4,4)).rotation_euler.x=0
else:
    cw=Mesh(); gt=Mesh(); H=1.45
    cw.box(.18,H,2*GZ,-GX,0,0).box(.18,H,2*GZ,GX,0,0).box(2*GX,H,.18,0,0,-GZ).box(5,H,.18,-GX+2.5,0,GZ+.3).box(5.6,H,.18,GX-2.8,0,GZ+.3); [cw.box(.4,H+.35,.4,x,0,GZ+.3) for x in(-3.6,3,-GX,GX)]
    cw.make('compound',white,.01); gt.box(6.1,.06,.05,-.3,.15,GZ+.3).box(6.1,.06,.05,-.3,1.4,GZ+.3).box(6.1,.06,.05,-.3,.75,GZ+.3); [gt.box(.022,1.3,.022,-3.3+k*.111,.15,GZ+.3) for k in range(55)]; gt.make('gate',rail)
    put('covered_car',2.2,1.5,.02,90); [put('exterior_aircon_unit',hx+.32,z,f*FH+.35,90) for f,z in((2,-.9),(3,2),(4,-.9),(5,2))]
    put('tree_small_02',7.1,8.4,0,60,h=4.6); put('tree_small_02',-7.2,5.6,0,150,h=4.2)
    for i in range(9): put('shrub_04',-7.9+R.uniform(-.1,.2),-7+i*1.35,0,R.uniform(0,360),h=R.uniform(.6,1),parts=i%4)
    for x in(-3.1,2.5): put('potted_plant_01',x,GZ-.6,.03,R.uniform(0,300),h=.9)
    put('potted_plant_02',1.1,hz+.7,FH*2+.02,0,h=.5); put('potted_plant_01',-1.05,hz+.75,FH*3+.02,30,h=.75); put('potted_plant_02',1.1,hz+.7,FH*4+.02,80,h=.5)
    Mesh().bar((2.6,TOP+.45,-3.6),(2.6,TOP+1.9,-3.6),.72,28).make('tank',plain('tank',(.02,.02,.022),.45),.03)
# ---------- camera: level, with vertical shift, like an architectural photograph ----------
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); COL.objects.link(cam); SC.camera=cam; dist=37; a_=math.radians(az); cam.location=(math.sin(a_)*dist,-math.cos(a_)*dist,7.2); cam.rotation_euler=(math.radians(90),0,a_); cd.lens=50; cd.shift_y=.075; cd.shift_x=-.03; cd.clip_end=500
if st<2:
    cam.location=(math.sin(a_)*25,-math.cos(a_)*25,10.5); cd.lens=40; cd.shift_x=cd.shift_y=0; cam.rotation_euler=(Vector((.3,-.2,1.2))-cam.location).to_track_quat('-Z','Y').to_euler()
sky(rot,1); render(out,res,res,smp,-.1)
