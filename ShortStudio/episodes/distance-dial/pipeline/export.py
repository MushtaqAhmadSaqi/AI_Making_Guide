"""Export evaluated Blender triangles and camera-space transforms for the local renderer."""
import bpy,struct,numpy as np,sys
from pathlib import Path
bpy.ops.wm.open_mainfile(filepath=str(Path(sys.argv[1] if len(sys.argv)>1 else 'blender/DistanceDial.blend').resolve()))
sc=bpy.context.scene
objects=[o for o in sc.objects if o.type=='MESH']
meshes=list(dict.fromkeys(o.data for o in objects))
with open('cache/meshes.bin','wb') as file:
 def put(*v): file.write(struct.pack('<'+'i'*len(v),*v))
 put(len(meshes),len(objects))
 for me in meshes:
  me.calc_loop_triangles();verts=np.empty((len(me.vertices),3),'<f4');inds=np.empty((len(me.loop_triangles),3),'<i4')
  me.vertices.foreach_get('co',verts.ravel());me.loop_triangles.foreach_get('vertices',inds.ravel())
  put(len(verts),len(inds),me.materials[0]['shader']);file.write(verts.tobytes());file.write(inds.tobytes())
 put(*(meshes.index(o.data) for o in objects))
 for frame in range(1,1081):
  sc.frame_set(frame);view=sc.camera.matrix_world.inverted()
  file.write(struct.pack('<f',sc.camera.data.ortho_scale*9/16))
  file.write(np.asarray([(view@o.matrix_world)[:3] for o in objects],dtype='<f4').tobytes())
print(len(objects),'objects,',len(meshes),'meshes, 1080 frames')
