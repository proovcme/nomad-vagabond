"""Bake a spreading field oak with crooked limbs, open forks and clustered autumn foliage."""
from pathlib import Path
import json
import math
import random
import struct
import numpy as np

rng = random.Random(1935)
vertices, colours, faces = [], [], []
parts = []
def vertex(p, colour, shade):
    vertices.append(p)
    colours.append([min(1, c*shade) for c in colour])
    return len(vertices)-1

def branch(a, b, width, tip):
    a, b = np.array(a), np.array(b)
    axis = b-a
    across = np.cross(axis, [0,0,1])
    across /= np.linalg.norm(across)
    other = np.cross(axis/np.linalg.norm(axis), across)
    start = len(vertices)
    for point, radius in [(a,width),(b,tip)]:
        for j in range(7):
            angle = j*math.tau/7
            vertex(point+radius*(across*math.cos(angle)+other*math.sin(angle)), (.17,.115,.066), .72+.27*math.cos(angle))
    for j in range(7):
        k=start+j; n=start+(j+1)%7
        faces.extend([(k,n,k+7),(n,n+7,k+7)])

def crown(center, radius):
    cx,cy,cz=center
    paint=rng.choice([(.37,.31,.074),(.39,.24,.048),(.28,.29,.064),(.54,.35,.07)])
    floor=vertex((cx,cy-radius*.54,cz),paint,.49)
    rings=[]
    for h,w in [(-.34,.72),(.04,1),(.47,.65)]:
        ring=[]
        for j in range(11):
            a=(j+rng.uniform(-.22,.22))*math.tau/11
            r=radius*w*rng.uniform(.78,1.19)
            ring.append(vertex((cx+r*math.cos(a),cy+radius*(h+rng.uniform(-.17,.17)),cz+r*math.sin(a)),paint,(.94+h*.55)*rng.uniform(.75,1.15)))
        rings.append(ring)
    # Sprays break the contour into leaves even when the inner crown is in shade.
    for j in range(11):
        edge=np.asarray(vertices[rings[1][j]])
        outward=edge-np.array(center);outward[1]=.18*radius
        tangent=np.array([-outward[2],0,outward[0]])
        root=vertex(edge-.12*outward,paint,.83)
        for sign in [-1,1]:
            mid=edge+outward*.12+sign*.10*tangent
            left=vertex(mid+.10*tangent,paint,.96)
            right=vertex(mid-.10*tangent,paint,.89)
            tip=vertex(mid+.19*outward+sign*.14*tangent+[0,-.13*radius,0],paint,1.27)
            faces.extend([(root,left,right),(right,left,tip)])
    peak=vertex((cx+.11*radius,cy+.75*radius,cz),paint,1.25)
    for j in range(11):
        k=(j+1)%11
        faces.extend([(floor,rings[0][j],rings[0][k]),(peak,rings[-1][k],rings[-1][j])])
        for low,high in zip(rings,rings[1:]):
            faces.extend([(low[j],high[j],low[k]),(low[k],high[j],high[k])])

base=(0,-.15,0); fork=(.24,2.15,-.19)
branch(base,fork,.57,.40)
clusters=[]
for j in range(11):
    ang=j*2.39996; spread=rng.uniform(2.1,4.05)*(1-j*.045)
    dx,dz=math.cos(ang),math.sin(ang)
    elbow=(.24+dx*spread*.49,2.64+j*.27,dz*spread*.49)
    branch(fork,elbow,.30-j*.011,.20)
    for sign in [-1,1]:
        reach=spread*rng.uniform(.86,1.12)
        tip=(reach*dx-sign*.66*dz,elbow[1]+rng.uniform(1.12,2.0),reach*dz+sign*.66*dx)
        branch(elbow,tip,.17,.045)
        clusters.append((tip,rng.uniform(1.09,1.56)))
parts.append(('Field oak bark',len(faces)))
for center,radius in clusters:
    crown(center,radius)
    cx,cy,cz=center
    crown((cx*.87,cy+.34,cz*.87),radius*.77)
parts.append(('Field oak foliage',len(faces)))

doc=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(name='Field oak',primitives=[])],materials=[],bufferViews=[],accessors=[])
buf=bytearray()
def accessor(values,dtype,kind,component):
    arr=np.asarray(values,dtype=dtype); start=len(buf);buf.extend(arr.tobytes())
    buf.extend(b'\0'*(-len(buf)%4))
    view=len(doc['bufferViews'])
    doc['bufferViews'].append(dict(buffer=0,byteOffset=start,byteLength=arr.nbytes))
    info=dict(bufferView=view,componentType=component,count=len(arr),type=kind)
    if kind=='VEC3':info.update(min=arr.min(axis=0).tolist(),max=arr.max(axis=0).tolist())
    doc['accessors'].append(info)
    return len(doc['accessors'])-1
start=0
for material,end in parts:
    ids,indices=np.unique(np.array(faces[start:end]),return_inverse=True);start=end
    positions=np.array(vertices)[ids]; normals=np.zeros_like(positions)
    triangles=indices.reshape(-1,3)
    a,b,c=positions[triangles].transpose(1,0,2)
    normal=np.cross(b-a,c-a)
    for side in triangles.T:np.add.at(normals,side,normal)
    normals/=np.maximum(np.linalg.norm(normals,axis=1)[:,None],1.e-9)
    attrs=dict(POSITION=accessor(positions,'<f4','VEC3',5126),NORMAL=accessor(normals,'<f4','VEC3',5126),COLOR_0=accessor(np.array(colours)[ids],'<f4','VEC3',5126))
    prim=dict(attributes=attrs,indices=accessor(indices.flatten(),'<u2','SCALAR',5123),material=len(doc['materials']))
    doc['meshes'][0]['primitives'].append(prim)
    doc['materials'].append(dict(name=material,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.95)))
doc['buffers']=[dict(byteLength=len(buf))]
header=json.dumps(doc,separators=(',',':')).encode();header+=b' '*(-len(header)%4)
path=Path(__file__).resolve().parents[1]/'assets/benchmark/models/trees/field_oak.glb'
path.write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(header)+len(buf),len(header),0x4e4f534a)+header+struct.pack('<II',len(buf),0x004e4942)+buf)
