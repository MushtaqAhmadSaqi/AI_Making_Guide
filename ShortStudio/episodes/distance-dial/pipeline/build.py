"""Build and bake the actual 3D scene. Launch from episode root."""
import bpy,math,os,json,sys
from mathutils import Vector
from motion import *
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.resolution_x=1080;sc.render.resolution_y=1920;sc.render.resolution_percentage=100
sc.render.fps=30;sc.frame_start=1;sc.frame_end=1080
sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=True
sc.world=bpy.data.worlds.new('Blue studio');sc.world.color=(.012,.022,.042)
sc.view_settings.view_transform='AgX'
mats=[]
for k,(name,rgb,metal,rough) in enumerate([
 ('Graphite',(.035,.065,.105),.77,.27),('Nickel',(.48,.59,.69),.93,.21),('Ink',(.008,.019,.032),.57,.36),
 ('Porcelain',(.28,.7,.89),.32,.22),('Enamel',(.98,.19,.025),.46,.23),('Steel',(.28,.4,.5),.74,.3),
 ('Copper',(.8,.32,.09),.91,.21),('Ivory',(.86,.84,.74),.31,.35)]):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=m.diffuse_color;p['Metallic'].default_value=metal;p['Roughness'].default_value=rough;m['shader']=k;mats.append(m)
def link(name,data):
 o=bpy.data.objects.new(name,data);sc.collection.objects.link(o);return o
def mesh(name,V,F,mat):
 me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.update();me.materials.append(mats[mat]);return me
from geometry import construct
construct(mesh,link,lambda *args:None)
for name,position,power,size,col in [('Strip',(-6,-4,10),1600,7,(.72,.85,1)),('Rim',(3,5,7),1900,5,(1,.7,.47)),('Fill',(5,-6,3),650,5,(.7,.84,1))]:
 l=bpy.data.lights.new(name,'AREA');l.energy=power;l.shape='RECTANGLE';l.size=size;l.size_y=1.8;l.color=col;o=link(name,l);o.location=position;o.rotation_euler=(-Vector(position)).to_track_quat('-Z','Y').to_euler()
cam=link('Motion control',bpy.data.cameras.new('Parallel measurement'));cam.data.type='ORTHO';sc.camera=cam
for f in range(1080):
 a,e,w,target=camera(f/30)
 eye=Vector((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))
 cam.location=Vector(target)+eye*24;cam.rotation_euler=(pi/2-e,0,a);cam.data.ortho_scale=w*16/9
 for k in ['location','rotation_euler']:cam.keyframe_insert(data_path=k,frame=f+1)
 cam.data.keyframe_insert(data_path='ortho_scale',frame=f+1)
for shot in json.load(open('storyboard/storyboard.json'))['shots']:sc.timeline_markers.new(shot['purpose'],frame=shot['frame']+1)
sc.frame_set(90);sc.render.filepath='//frames/'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('blender/DistanceDial.blend').resolve()),compress=True)
