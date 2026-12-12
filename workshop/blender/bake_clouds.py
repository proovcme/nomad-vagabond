"""Bake the editable ellipsoids in Clouds.blend to two Babylon RG8 fields."""
import gzip
from pathlib import Path
import struct
import bpy
import numpy as np

OUT = Path(__file__).resolve().parents[2] / 'assets' / 'models'
# World metres in game axes. Local +Z points towards the poster viewpoint.
BANKS = {'High': (820, 288, 322), 'Low': (680, 280, 336)}
RES = (240, 84, 88)


def bake(name, size):
    group = bpy.context.scene.collection.children[name]
    origin = np.array(group['origin'])
    axes = [np.linspace(-s*.5, s*.5, n, endpoint=False, dtype='f')+s/(2*n)
            for s, n in zip(size, RES)]
    step = np.array(size) / RES
    field = np.full(RES[::-1], 90., 'f')
    for obj in sorted(group.objects, key=lambda o: o.name):
        # Blender X,-Y,Z -> game X,Y,Z. Local transforms include the
        # individual puff's lean, size and the offset of its bank in the file.
        mat = np.array(obj.matrix_world)
        mat[:3, 3] -= origin
        inv = np.linalg.inv(mat).astype('f')
        centre = mat[:3, 3]
        extent = np.linalg.norm(mat[:3, :3], axis=1)
        extent = extent[[0, 2, 1]]
        centre = centre[[0, 2, 1]] * (1, 1, -1)
        if np.any(np.abs(centre)+extent > np.array(size)*.5-6):
            raise ValueError(f'{obj.name} crosses the padded boundary of {name}')
        # Limit each calculation to the neighbourhood of this puff.
        slices = tuple(slice(*axis.searchsorted([c-e-42,c+e+42]))
                       for axis,c,e in zip(axes,centre,extent))
        x,y,z = [axis[s] for axis,s in zip(axes,slices)]
        def coord(row):
            a,b,c,d = row
            return a*x[None,None,:] - b*z[:,None,None] + c*y[None,:,None]+d
        u,v,w = map(coord,inv[:3])
        radius = np.sqrt(u*u+v*v+w*w)
        # Approximate signed distance using the ellipsoid gradient.
        grad = np.sqrt(sum((u*a+v*b+w*c)**2 for a,b,c in inv[:3,:3].T))
        distance = (radius-1)*radius/np.maximum(grad,1e-6)
        region = field[slices[::-1]]
        smooth = float(obj.get('blend_m', 6.))
        union = np.minimum(region,distance)
        region[:] = union-np.maximum(smooth-np.abs(region-distance),0)**2/(4*smooth)
    if not np.any(field < 0) or min(np.take(field,[0,-1],axis=i).min() for i in range(3)) < 4:
        raise ValueError(f'Check {name} field and margins')
    # Anchor smaller billows in the field so they stay still during a flyby.
    rng = np.random.default_rng(216)
    def wash(period):
        freq = np.array(size[::-1])/period
        values = rng.uniform(-1,1,tuple(np.ceil(freq).astype(int)+1)).astype('f')
        for i,n in enumerate(field.shape):
            sample = np.linspace(0,freq[i],n,endpoint=False,dtype='f')
            idx = sample.astype(int)
            f = (sample-idx).astype('f').reshape([n if j==i else 1 for j in range(3)])
            f = f*f*(3-2*f)
            values = np.take(values,idx,axis=i)*(1-f) + np.take(values,idx+1,axis=i)*f
        return values
    folds = wash(18)
    field += (folds*4.4 + wash(8)*1.6)*np.clip(1-np.abs(field)/28,0,1)
    # Treat a cloud as overlapping washes. Broad upper surfaces collect
    # warm light. Creases below other lobes keep a cool secondary tone.
    dz,dy,dx = np.gradient(field,*step[::-1])
    light = (.79*dy+.47*dz+.35*dx)/np.maximum(.05,np.sqrt(dx*dx+dy*dy+dz*dz))
    cover = np.zeros_like(field)
    for r in (12,32,63):
        shift = np.rint(np.array([.35,.79,.47])*r/step).astype(int)
        indices = [np.minimum(n-1,np.arange(n)+d) for n,d in zip(RES,shift)]
        above = field[np.ix_(*indices[::-1])]
        cover += np.clip((field+r*.26-above)/r,0,1)/3
    height = axes[1][None,:,None]/size[1]
    pigment = .58 + light*.28 + height*.40 - cover*.33 + folds*.053 + wash(34)*.065
    data = np.empty((*field.shape,2),dtype='u1')
    data[...,0] = np.clip(np.round(field*2+72),0,255)
    data[...,1] = np.where(np.abs(field)<34,np.clip(pigment*255,0,255),127)
    dest = OUT / ('cloud-'+name.lower()+'.bin')
    header = struct.pack('<4s6H', b'CLD1', *RES, *size)
    dest.write_bytes(header+gzip.compress(data.tobytes(),compresslevel=7,mtime=0))
    print(name,len(group.objects),'puffs',dest.stat().st_size,'bytes')


if __name__ == '__main__':
    for name,size in BANKS.items():
        bake(name,size)
