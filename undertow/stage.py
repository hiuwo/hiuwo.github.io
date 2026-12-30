import bpy as b, math, random, json, sys, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from math import pi,sin,cos
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.cycles.max_bounces=3
s.render.resolution_x=1080;s.render.resolution_y=810;s.render.resolution_percentage=100
s.world=b.data.worlds.new('dark');s.world.color=(.018,.026,.047)
s.view_settings.look='AgX - Medium High Contrast'
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94
mats={}
def mat(hex):
 if hex in mats:return mats[hex]
 m=b.data.materials.new(hex);m.use_nodes=True;nodes=m.node_tree.nodes;p=nodes.get('Principled BSDF');col=tuple((int(hex[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 p.inputs['Base Color'].default_value=col
 if '+' in hex:p.inputs['Emission Color'].default_value=col;p.inputs['Emission Strength'].default_value=5
 if '*' in hex:p.inputs['Metallic'].default_value=.76;p.inputs['Roughness'].default_value=.29
 if '~' in hex or '#' in hex:
  n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=75 if '~' in hex else 15
  bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.018
  m.node_tree.links.new(n.outputs[0],bump.inputs['Height']);m.node_tree.links.new(bump.outputs[0],p.inputs['Normal']);p.inputs['Roughness'].default_value=.22 if '~' in hex else .54
 mats[hex]=m;return m
def put(o,x,y,z,c,rot=(0,0,0)):
 o.location=(x,y,z);o.rotation_euler=rot;o.data.materials.append(mat(c));return o
def box(x,y,z,w,d,h,c,a=0):
 mesh=b.data.meshes.new('b');mesh.from_pydata([(i*w/2,j*d/2,k*h/2) for i in (-1,1) for j in (-1,1) for k in (-1,1)],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
 o=b.data.objects.new('b',mesh);s.collection.objects.link(o);put(o,x,y,z,c,(0,0,a))
 if min(w,d,h)>.055:mod=o.modifiers.new('rim','BEVEL');mod.width=.012;mod.segments=2
 return o
def cyl(x,y,z,r,h,c,rot=(0,0,0)):
 b.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=h);return put(b.context.object,x,y,z,c,rot)
def ball(x,y,z,w,d,h,c):
 b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12);o=put(b.context.object,x,y,z,c);o.scale=(w,d,h);return o
def pipe(a,bp,r,c):
 v=Vector(bp)-Vector(a);return cyl(*((Vector(a)+Vector(bp))/2),r,v.length,c,v.to_track_quat('Z','Y').to_euler())
def label(x,y,z,txt,size,c,a=0):
 b.ops.object.text_add();o=put(b.context.object,x,y,z,c,(pi/2,0,a));o.data.body=txt;o.data.size=size;o.data.align_x='CENTER';o.data.align_y='CENTER'
def lamp(x,y,z,p,col,r=1):
 b.ops.object.light_add(type='POINT',location=(x,y,z));l=b.context.object.data;l.energy=p;l.color=col;l.shadow_soft_size=r
M='b5c1c1*';K='141a24';W='e2e3d8';R='a12822';A='54d4df+';B='14548a';Y='fbb936';rand=random.uniform
def door(side,t,txt,col):
 a=-side*pi/2
 def xy(u,v):return (side*(3-v),t-side*u) if side else (t+u,7-v)
 def panel(u,v,z,w,d,h,c):box(*xy(u,v),z,w,d,h,c,a)
 panel(0,.03,1.21,1.59,.12,2.42,M);panel(0,.1,1.16,1.43,.06,2.32,K)
 for i in [-1,1]:
  panel(i*.354,.14,1.15,.696,.045,2.29,col)
  if txt!='LIFT':
   for v,r,c in [(.17,.253,M),(.184,.222,K),(.196,.204,'60828a')]:cyl(*xy(i*.353,v),1.63,r,.02,c,(pi/2,0,a))
   panel(i*.095,.19,1.02,.05,.07,.37,M)
 panel(0,.08,2.57,1.55,.06,.25,K);label(*xy(0,.115),2.57,txt,.147,'bbefdd+' if txt!='LIFT' else 'ff7850+',a)
 panel(.94,.065,1.15,.135,.08,.21,M);panel(.94,.111,1.2,.1,.01,.03,'ff5132+')
 lamp(*xy(0,.52),2.68,30,(.48,.88,1),.44)
def poster(i,y):
 box(i*2.968,y,1.75,.04,1.09,1.37,W);box(i*2.939,y,2.3,.03,1,.1,random.choice([B,R]))
 for j in range(3):
  for k in range(15):box(i*2.94,y-.33+j*.33,1.19+k*.068,.025,rand(.19,.29),.017,K)
  box(i*2.92,y-.33+j*.33,rand(1.45,1.98),.03,.295,.25,random.choice([B,K,'6a807b']))
def bench(i,y,d,style):
 x=2.49*i
 box(x,y,.47,.87,d,.9,'929e9c');box(x,y,.941,1,d+.04,.08,K)
 for j in range(round(d/.62)):
  q=y-d/2+(j+.5)*d/round(d/.62)
  for z in [.255,.55,.824]:
   box(i*2.03,q,z,.045,d/round(d/.62)-.016,.26,W);box(i*1.99,q,z+.04,.04,.17,.025,M)
  if style==1:
   box(x,q,2.39,.66,.6,.91,W);box(i*2.15,q+.17,2.29,.025,.023,.16,K)
  for k in range(5):
   u=x+rand(-.33,.33);v=q+rand(-.22,.22);h=rand(.08,.27)
   cyl(u,v,.98+h/2,.048,h,random.choice([W,'6f9b99','784932']));cyl(u,v,.99+h,.039,.039,random.choice([R,Y,B]))
 if style==2:
  for q in [y-.65,y+.65]:
   box(x,q,1.35,.18,.04,.7,K);box(x,q,1.54,.14,.74,.51,K);box(x-i*.076,q,1.54,.009,.68,.43,'216071+')
   for k in range(12):box(x-i*.09,q,1.37+k*.03,.01,rand(.25,.61),.007,A)
  lamp(i*1.9,y,1.55,40,(.1,.84,1))
def stool(x,y):
 cyl(x,y,.57,.27,.09,K);cyl(x,y,.31,.044,.5,M)
 for j in range(5):
  a=j*1.257;pipe((x,y,.15),(x+cos(a)*.32,y+sin(a)*.32,.06),.032,K)
def make(n):
 random.seed(7183+n);b.ops.object.select_all(action='SELECT');b.ops.object.delete(use_global=False)
 b.ops.object.camera_add(location=([-.62,.34,-.88,.52,-.4,.56,-.62,.47][n],-5,3.34));cam=s.camera=b.context.object;cam.data.lens=29
 cam.rotation_euler=(Vector((0,3.37,1.04))-cam.location).to_track_quat('-Z','Y').to_euler()
 for i in [-1,1]:
  box(i*3.09,3,1.8,.18,8,3.6,'bbbfaf#');box(i*2.97,3,.08,.06,8,.16,K)
  box(i*2.966,3,3.11,.07,8,.13,M)
 box(0,7.1,1.8,6,.2,3.6,'a7aea5#');box(0,6.97,.08,6,.06,.16,K)
 box(0,3,-.11,6,10,.2,K)
 for i in range(6):
  for j in range(-2,7):box(i-2.5,j+.5,-.055,.997,.997,.11,['949e9d~','a3b4af~','819698~','575d66~','749797~','547578~','88877b~','845e47~'][n])
 for y in [1.3,5.1]:
  box(0,y,3.48,1.67,.66,.1,M);box(0,y,3.424,1.58,.55,.02,'c4eee8+')
  lamp(0,y,3.17,[96,69,127,26,79,42,88,50][n],(.58,.83,1) if y>3 else (.94,.71,.54),.76)
 box(0,3,3.6,6,8,.1,'939487')
 if n==0:
  door(-1,2.85,'LIFT',M);door(1,3.9,'RESEARCH','21565c')
  for i in range(3):
   box(-2+i*2,6.86,1.89,1.94,.1,2.88,'436682+')
   for j in range(5):
    x=-2.73+i*2+.366*j;h=rand(.61,1.78);box(x,6.75,.5+h/2,.35,.12,h,'25384a')
    for k in range(int(h*7)):box(x,6.68,.54+.14*k,.25,.02,.038,random.choice(['c59562+','4a6373','476889+']))
  lamp(0,6.3,2.6,187,(.23,.58,1))
  for i in range(4):
   x=i*.84-1.97;box(x,6.08,.32,.81,.84,.52,'243342');box(x,6.42,.78,.81,.2,.54,'334151')
  cyl(2.45,5.54,.46,.26,.91,M);cyl(2.45,5.54,.92,.21,.02,K)
  box(-2.62,4.47,.7,.58,.69,1.4,B)
  for k in range(3):box(-2.32,4.47,.38+k*.38,.035,.46,.15,[M,Y,R][k])
 if n==1:
  door(-1,1.8,'LOBBY','21565c');door(1,2.55,'SURGERY','853937');door(-1,5.05,'OPTICS','354d81');door(0,.45,'WET LAB','216962')
  poster(1,5.65);poster(1,4.4);poster(-1,3.45)
  for j in range(2):
   x=-2.31+j*.44;cyl(x,6.42,.47,.166,.88,R);cyl(x,6.42,.94,.06,.15,K)
  lamp(-2.2,6.09,1.74,55,(1,.07,.025))
 if n==2:
  door(-1,2,'HALL','853937');bench(1,4.23,4.9,1);bench(-1,5.4,2.61,2)
  box(.04,5.86,.43,.63,.67,.86,M);box(.04,5.86,.91,1.72,.93,.13,M);box(.04,5.86,1.01,1.58,.89,.07,'226d6c')
  cyl(0,5.86,2.88,.055,1.13,M);cyl(0,5.86,2.32,.52,.21,W);cyl(0,5.86,2.21,.43,.02,'ffeece+');lamp(0,5.86,2,83,(1,.7,.45),.35)
  stool(1.36,5.67);poster(-1,3.4)
 if n==3:
  door(1,2,'HALL','354d81');bench(-1,3.3,3.4,2)
  for i in range(65):cyl(-2.94+i*.092,6.76+sin(i)*.05,1.73,.081,3.45,'141523')
  box(.78,5.6,.51,2.81,1.63,.99,K);box(.78,5.6,1.06,2.92,1.74,.13,M)
  for i in range(19):
   x=rand(-.42,2);y=rand(5,6.2);cyl(x,y,1.29,.025,.34,K);box(x,y,1.48,.134,.08,.14,K);cyl(x,y-.05,1.48,.05,.02,'436363*',(pi/2,0,0))
  if os.path.basename(os.getcwd())=="dim":stool(-1.63,4.75);lamp(1,5.23,1.71,11,(.07,.25,.38),.52)
  else:pipe((-.52,5,1.49),(2.08,5,1.49),.009,'ff2711+');lamp(1,5.23,1.71,64,(1,.015,.01),.21);stool(-1.63,4.75)
 if n==4:
  door(-1,1.96,'HALL','216962');door(1,4.27,'NEURAL','7d602e');door(0,0,'AQUATICS','17435d')
  bench(-1,5.14,3.23,1);poster(1,2.1)
  pipe((2.83,5.77,1.26),(2.83,5.77,2.7),.035,Y);pipe((2.83,5.77,2.69),(2.04,5.77,2.69),.04,Y);cyl(2.04,5.77,2.63,.24,.12,Y)
  for z in [.54,1.08,1.62]:box(2.64,6.53,z-.27,.62,.78,.53,'986c45#')
 if n==5:
  door(-1,1.85,'WET LAB','17435d')
  for i in range(2):
   box(-1.37+2.74*i,3.5,.005,.18,7,.012,K)
   for j in range(70):box(-1.37+2.74*i,.1*j,.014,.18,.018,.01,M)
  for j in range(5):
   y=1.56+j*.91;box(2.12,y,1.52,.1,.09,3,B)
   for k in range(3):
    z=1+k*.69;box(2.58,y,z,.87,.93,.08,B);box(2.55,y,z+.26,.72,.66,.45,'22516a~');box(2.153,y,z+.39,.034,.73,.042,'78a6a2');box(2.13,y,z+.25,.03,.18,.12,W)
  for x in [-1.8,0,1.8]:
   box(x,6,.53,1.75,1.52,1.04,'b3cbc6');box(x,6,1.06,1.76,1.49,.045,'134359~');box(x,5.25,.72,1.47,.03,.56,'145669+')
   pipe((x,6.46,1),(x,6.46,2),.05,B);pipe((x,6.46,1.95),(x,5.7,1.95),.038,W)
  lamp(-1,5,1.65,74,(.07,.86,1));lamp(2,3.27,.69,60,(.19,.28,1))
  ball(0,5.16,.79,.29,.13,.26,'a64326');ball(.135,5.03,.76,.055,.03,.041,Y)
  for j in range(8):
   a=(j-3.5)*.21
   for k in range(14):ball(k*a*.091+.05*sin(k*.71+j),5.12,.68-.021*k+.084*sin(k*.42+j),.083-.004*k,.055,.063-.003*k,'ae4d33')
 if n==6:
  door(1,1.96,'WET LAB','7d602e');bench(-1,4.3,4.92,2);bench(1,5.58,2.49,1)
  cyl(0,5.32,.31,.38,.6,M);box(0,5.32,.68,.88,.89,.19,'473738');box(0,5.72,1.29,.96,.22,1.44,'453539');box(0,5.54,1.85,.55,.22,.47,'88786b')
  for i in [-1,1]:
   box(.56*i,5.28,.91,.14,.76,.17,M);cyl(.88*i,5.74,1.29,.07,2.59,M);pipe((.88*i,5.74,2.49),(0,5.27,2.49),.066,M)
  cyl(0,5.27,2.34,.24,.24,W);lamp(0,5,2.12,60,(1,.54,.22),.28)
  for i in [-1,1]:
   box(i*1.45,6.51,1.16,.72,.8,2.32,K)
   for k in range(12):box(i*1.45,6.08,.19+.171*k,.63,.05,.129,M);box(i*1.45+.23,6.04,.19+.171*k,.046,.03,.021,A)
 b.context.view_layer.update()
 def proj(x,y,z):
  v=world_to_camera_view(s,cam,Vector((x,y,z)));return [v.x*v.z*1080,(1-v.y)*v.z*810,v.z]
 p=proj(0,0,0);json.dump([p]+[[a-d for a,d in zip(proj(*v),p)] for v in [(1,0,0),(0,1,0),(0,0,1)]],open(str(n)+'.json','w'))
 s.render.filepath=os.path.abspath(str(n)+'.jpg');b.ops.render.render(write_still=True)
for i in [int(i) for i in sys.argv[sys.argv.index('--')+1:]]:make(i)
