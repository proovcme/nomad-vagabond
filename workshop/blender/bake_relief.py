"""Bake local contact shading into the active colour layer. Run on a saved game scene.

The base colour survives in a second layer. Use -- --reset to take a new
base after painting. The ordinary GLB exporter needs no ray tracing.
"""
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0,str(Path(__file__).parent))
from export import export

scene=bpy.context.scene
objects=[o for o in scene.collection.children['Game'].all_objects
         if o.type=='MESH' and o.name!='Envelope' and not o.name.endswith(' proxy')
         and o.data.color_attributes.get('Livery')]
reach={'Osa':.62,'Brodyaga':3.5,'Channel1938':.8,'Flotilla':2.8,
       'Dover':3.2,'Boulogne':3.2,'Bellevue':2,'Northlight':2}[scene.name]
# A cosine-weighted hemisphere, shared by every vertex on a flat face.
rays=[]
for i in range(12):
    r=math.sqrt((i+.5)/12)
    rays.append(Vector((math.cos(i*2.39996)*r, math.sin(i*2.39996)*r, math.sqrt(1-r*r))))

def bake(o):
    mesh=o.data
    dist=reach
    if o.name=='Strata':dist=12
    if o.name in ('Harbour','Packet'):dist=1.05
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[tuple(f.vertices) for f in mesh.polygons])
    layers=mesh.color_attributes
    if 'Unshaded' not in layers or '--reset' in sys.argv:
        if 'Unshaded' not in layers:layers.new(name='Unshaded',type='FLOAT_COLOR',domain='CORNER')
        for src,dst in zip(layers['Livery'].data,layers['Unshaded'].data):
            dst.color=src.color
    source=layers['Unshaded'].data
    target=layers['Livery'].data
    layers.active_color=layers['Livery']
    layers.render_color_index=layers.find('Livery')
    for f in mesh.polygons:
        n=f.normal
        if n.length_squared<.8: continue
        center=f.center
        # Flat window panes, pinstripes and fabric can be visible on either side.
        if tree.ray_cast(center+n*.003,n,.15)[0] is not None and tree.ray_cast(center-n*.003,-n,.15)[0] is None:n=-n
        rotation=n.to_track_quat('Z','Y')
        hemisphere=[rotation@r for r in rays]
        for j in f.loop_indices:
            corner=mesh.vertices[mesh.loops[j].vertex_index].co
            p=corner.lerp(center,.072)+n*.003
            occluded=0
            for d in hemisphere:
                length=tree.ray_cast(p,d,dist)[3]
                if length is not None:occluded+=1-length/dist
            weight=min(.83,occluded/len(rays))
            red,green,blue,a=source[j].color
            target[j].color=(red*(1-.79*weight),green*(1-.72*weight),blue*(1-.57*weight),a)
    print(o.name,len(mesh.polygons),flush=True)

for ob in objects:bake(ob)
assert objects
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath,compress=True)
export()
