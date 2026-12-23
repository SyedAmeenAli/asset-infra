"""Eye-level pictures of the furnished sample floor. Usage: blender -b --factory-startup --python room.py -- living|bedroom OUT WIDTH HEIGHT SAMPLES"""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
_q=sys.argv[sys.argv.index('--')+1:]; WHICH,OUTF=_q[0],os.path.abspath(_q[1]); RX,RY,SMP=map(int,_q[2:5])
s=open(HERE+('/floor.py' if os.path.exists(HERE+'/floor.py') else '/int.py'),encoding='utf8').read(); s=s[:s.index('# ---- plain surface that only catches')].replace('H=2.25','H=2.85')
sys.argv=['x','--','4','x','100','100','1','0']; exec(s)
SC.cycles.texture_limit_render='2048'; SC.render.use_simplify=True
Mesh().box(W-.1,.12,D-.1,0,H,0).make('ceiling',plain('ceil',(.86,.85,.82),.95))
for x in(-1.86,1.86): pass
tr=Mesh(); lampm=plain('lampglow',(1,.8,.55),.5); lampm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.72,.42,1); lampm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=14
for x,z in((-1.2,2.2),(.8,2.2),(-1.2,4.8),(.8,4.8),(2.6,-1),(3,.8),(2.2,-3.2),(3.9,-3.2)): tr.bar((x,H-.012,z),(x,H+.01,z),.055,24)
tr.make('downlights',lampm)
def lamp(x,y,z,e,sz,c=(1,.86,.7)):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=sz; l.color=c; o=bpy.data.objects.new('a',l); o.location=(x,-z,y); COL.objects.link(o); return o
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); COL.objects.link(cam); SC.camera=cam; cd.clip_start=.05
def look(p,t,lens): cam.location=(p[0],-p[2],p[1]); d=Vector((t[0],-t[2],t[1]))-cam.location; d.z=0; cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); cd.lens=lens
if WHICH=='living':
    look((-1.62,1.32,1.62),(1.25,1.3,5.9),20); cd.shift_y=-.05; lamp(-.1,H-.05,3.6,75,2.6); lamp(.6,H-.05,.4,45,1.8)
else:
    look((1.32,1.42,-3.3),(4.0,1.2,-5.35),19); cd.shift_y=-.06; lamp(2.6,H-.05,-3.8,70,2.4)
sky(205,2.4); SC.world.cycles.sampling_method='MANUAL'; SC.world.cycles.sample_map_resolution=1024
su=bpy.data.lights.new('sun','SUN'); su.energy=9; su.angle=.02; su.color=(1,.9,.76); so=bpy.data.objects.new('sun',su); so.rotation_euler=(math.radians(58),0,math.radians(24 if WHICH=='living' else 105)); COL.objects.link(so)
for o in SC.objects:
    if o.name.startswith('glass'): o.hide_render=True
put('potted_plant_02',2.15,-5.5,.48,30,h=.5)
render(OUTF,RX,RY,SMP,1.05)
