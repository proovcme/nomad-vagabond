"""Bake the island fleet's Swordfish- and Skua-inspired airframes (NumPy, trimesh)."""
from pathlib import Path
import math
import numpy as np
import trimesh as tm

OUT = Path(__file__).resolve().parents[1] / "assets/aircraft"
LINEN, GREEN, BLUE, WHITE, RED = "#dac998", "#687365", "#263e59", "#f4dfc0", "#ae4938"
METAL, DARK, WOOD = "#999c90", "#353737", "#845733"


def bake(biplane):
    scene = tm.Scene()
    fixed = []
    def finish(mesh, colour, target=None):
        mesh.visual.face_colors = [int(colour[i:i+2],16) for i in (1,3,5)] + [255]
        (fixed if target is None else target).append(mesh)
        return mesh
    def join(parts, name, origin=(0,0,0)):
        mesh = tm.util.concatenate(parts)
        mesh.apply_translation(-np.array(origin))
        scene.add_geometry(mesh,node_name=name,geom_name=name,transform=tm.transformations.translation_matrix(origin))
    def loft(rows, colour):
        n=len(rows[0])
        faces=[]
        for i in range(len(rows)-1):
            for j in range(n):
                a=i*n+j;b=i*n+(j+1)%n
                faces.extend([[a,b,b+n],[a,b+n,a+n]])
        for j in range(1,n-1):
            faces.extend([[0,j+1,j],[(len(rows)-1)*n,(len(rows)-1)*n+j,(len(rows)-1)*n+j+1]])
        m=tm.Trimesh(vertices=np.reshape(rows,(-1,3)),faces=faces,process=False)
        if m.volume<0:m.invert()
        return finish(m,colour)
    def body(stations,colour):
        return loft([[(w*math.cos(a),y+h*math.sin(a),z) for a in np.arange(24)*math.tau/24] for z,w,h,y in stations],colour)
    def rod(a,b,r,c,target=None):
        return finish(tm.creation.cylinder(radius=r,segment=[a,b],sections=12),c,target)
    def egg(x,y,z,w,h,d,c):
        m=tm.creation.icosphere(subdivisions=2);m.apply_scale([w,h,d]);m.apply_translation([x,y,z]);return finish(m,c)
    def wing(span,chord,y,z,c):
        return loft([[(f*span/2,y+.15*abs(f)+v*chord*k,z+.33*abs(f)+u*chord*k) for u,v in [(-.46,0),(-.35,.074),(-.12,.096),(.25,.047),(.54,0),(.21,-.032),(-.29,-.04)]] for f,k in [(-1,.12),(-.96,.66),(-.86,.88),(-.35,1),(0,1),(.35,1),(.86,.88),(.96,.66),(1,.12)]],c)
    body([(-3.55,.61,.59,2),(-3.12,.74,.78,2),(-1.9,.8,.86,2),(-.7,.76,.63,1.95),(1.65,.54,.45,2),(3.8,.23,.25,2.19),(4.8,.065,.12,2.25)],GREEN if biplane else BLUE)
    body([(-3.74,.53,.53,2),(-3.58,.81,.81,2),(-3.07,.83,.82,2),(-2.94,.70,.72,2)],METAL)
    for i in range(9):
        a=i*math.tau/9
        egg(.48*math.cos(a),2+.48*math.sin(a),-3.7,.14,.14,.14,DARK)
    wing(13.4 if biplane else 12.3,1.97 if biplane else 2.95,1.5,-.85,GREEN)
    if biplane:
        wing(14,2,3.83,-1.24,LINEN)
        for s in [-1,1]:
            for x in [1,4.8]:
                for z in [-1.92,-.56]:
                    rod([s*x,1.56,z+.42],[s*(x+.31),3.86,z],.055,DARK)
                rod([s*x,1.57,-1.46],[s*(x+.31),3.86,-.55],.023,METAL)
            rod([s,1.62,-1.55],[s*5.11,3.88,-1.92],.022,METAL)
            rod([s*4.8,1.62,-1.55],[s*1.31,3.88,-1.92],.022,METAL)
        for z in [-.82,.63,1.38]:
            egg(0,2.49,z,.45,.13,.43,DARK)
            egg(0,2.56,z+.22,.27,.23,.13,WOOD)
    else:
        body([(-1.9,.12,.12,2.55),(-1.45,.59,.50,2.57),(-.75,.61,.61,2.59),(.97,.49,.46,2.46),(1.61,.13,.10,2.42)],"#65868e")
        for z,w,h in [(-1.43,.59,.51),(-.73,.62,.63),(.12,.57,.57),(.93,.49,.47)]:
            last=None
            for a in np.linspace(0,math.pi,9):
                p=[w*math.cos(a),2.55+h*math.sin(a),z]
                if last is not None:rod(last,p,.033,METAL)
                last=p
    wing(5.0,1.4,2.23,3.75,LINEN if biplane else METAL)
    loft([[(x,y,z) for y,z in [(2.16,2.98),(3.42,3.66),(3.73,4.27),(3.66,4.65),(2.14,4.81)]] for x in [-.07,.07]],RED)
    for side in [-1,1]:
        x=side*1.32
        gear=[]
        rod([side*.58,1.48,-1.65],[x,.43,-1.36],.095,METAL,gear)
        rod([side*.56,1.49,-.23],[x,.43,-1.36],.075,METAL,gear)
        rod([x-.16,.43,-1.36],[x+.16,.43,-1.36],.43,DARK,gear)
        rod([x-.172,.43,-1.36],[x+.172,.43,-1.36],.21,METAL,gear)
        join(gear,'gear_'+('L' if side<0 else 'R'),[x,1.49,-1.36])
        x=side*(5.15 if biplane else 4.5);y=4.15 if biplane else 1.90
        for radius,c in [(.64,BLUE),(.42,WHITE),(.22,RED)]:
            rod([x,y,-1.2],[x,y+.012,-1.2],radius,c);y+=.014
    gear=[]
    rod([0,2.06,3.96],[0,1.46,4.26],.08,METAL,gear)
    rod([-.11,1.43,4.26],[.11,1.43,4.26],.23,DARK,gear)
    join(gear,'gear_tail',[0,2.06,3.96])
    blades=[]
    for i in range(3):
        a=i*math.tau/3
        m=tm.creation.icosphere(subdivisions=2);m.apply_scale([.145,.74,.061]);m.apply_translation([.065,.73,0]);m.apply_transform(tm.transformations.rotation_matrix(a,[0,0,1]));m.apply_translation([0,2,-3.94]);finish(m,WOOD,blades)
    rod([0,2,-4.07],[0,2,-3.82],.18,METAL,blades)
    join(blades,'propeller_nose',[0,2,-3.94])
    join(fixed,'airframe')
    name='fleet_biplane' if biplane else 'fleet_diver'
    def paint_material(document):
        document['materials']=[{'name':'Marine dope and linen','pbrMetallicRoughness':{'metallicFactor':.12,'roughnessFactor':.81}}]
        for mesh in document['meshes']:
            for primitive in mesh['primitives']:
                primitive['material']=0
    (OUT/(name+'.glb')).write_bytes(tm.exchange.gltf.export_glb(scene,include_normals=True,tree_postprocessor=paint_material))


if __name__ == '__main__':
    bake(True)
    bake(False)
