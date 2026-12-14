"""Bake the six hangar adaptations. Metres, Y up, nose along -Z. Requires NumPy."""
import json
from math import cos, sin, tau, pi
from pathlib import Path
import struct
import numpy as np

OUT = Path(__file__).resolve().parents[1] / 'assets/aircraft'
INK, BLACK, SILVER, PEARL, GOLD, CREAM = '203442','151f2c','8fa9ac','d1ded7','ffc155','fff2cb'
BLUE, RED, TEAL, GLASS, WOOD = '1956ad','d13329','09726e','1e5368','8a4826'
SIDES = [-1, 1]


def unit(v):
    return v / np.linalg.norm(v)


class Frame:
    def __init__(self):
        self.parts = {}
        self.node('airframe')

    def node(self, name, origin=(0, 0, 0)):
        self.active = self.parts.setdefault(name, (origin, []))[1]

    def surface(self, points, faces, color, smooth=True):
        p, f = np.array(points, float), np.array(faces, int)
        a,b,c = p[f].transpose(1,0,2)
        n = np.cross(b-a,c-a)
        if (n*a).sum() < 0:
            f = f[:, ::-1]
            n *= -1
        length = np.linalg.norm(n,axis=1)
        assert np.min(length)>1e-10
        n /= length[:,None]
        normals = np.zeros_like(p)
        for k in range(3):
            np.add.at(normals,f[:,k],n)
        normals /= np.maximum(1e-8,np.linalg.norm(normals,axis=1))[:,None]
        if not smooth or (normals[f]*n[:,None]).sum(axis=2).min()<.025:
            p = p[f].reshape(-1,3)
            normals = np.repeat(n,3,axis=0)
            f = np.arange(len(p)).reshape(-1,3)
        rgb = np.array(list(bytes.fromhex(color)))/255
        linear = np.where(rgb<.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
        self.active.append((p,normals,np.tile(linear,(len(p),1)),f))

    def loft(self, rings, color, closed=False):
        count, n = len(rings),len(rings[0])
        verts = np.array(rings).reshape(-1,3).tolist()
        faces = []
        for i in range(count if closed else count-1):
            for j in range(n):
                a=i*n+j
                b=i*n+(j+1)%n
                c,d=(b+n)%len(verts),(a+n)%len(verts)
                faces.extend([(a,b,c),(a,c,d)])
        if not closed:
            for i in (0,count-1):
                row=np.array(rings[i])
                start=len(verts)
                verts.extend(row.tolist()+[row.mean(axis=0).tolist()])
                for j in range(n):
                    tri=(start+j,start+(j+1)%n,start+n)
                    faces.append(tri if i else tri[::-1])
        self.surface(verts,faces,color)

    def body(self, stations, color, x=0, n=24, exponent=1):
        # z, horizontal and vertical radii, station centreline height
        def power(q):
            return np.sign(q)*abs(q)**exponent
        self.loft([[(x+w*power(cos(a)),y+h*power(sin(a)),z)
                    for a in np.arange(n)*tau/n] for z,w,h,y in stations],color)

    def rod(self,a,b,r,color,n=8):
        v=unit(np.subtract(b,a))
        u=unit(np.cross(v,[0,1,0] if abs(v[1])<.9 else [1,0,0]))
        w=np.cross(v,u)
        ring=np.array([r*(cos(t)*u+sin(t)*w) for t in np.arange(n)*tau/n])
        self.loft([ring+a,ring+b],color)

    def box(self,p,size,color):
        x,y,z=p
        a,b,c=np.array(size)*.5
        v=[(x+i*a,y+j*b,z+k*c) for i in SIDES for j in SIDES for k in SIDES]
        f=[]
        for i,j,k,l in [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]:
            f.extend([(i,j,k),(i,k,l)])
        self.surface(v,f,color,False)

    def foil(self,stations,color,side=1,angle=0,x=0):
        # span station, leading edge, chord, half thickness, height
        def shape(s,z,c,t,y):
            return [(x+side*(s*cos(angle)-t*sin(a)*sin(angle)),
                     y+s*sin(angle)+t*sin(a)*cos(angle),
                     z+c*(1-cos(a))/2) for a in np.arange(20)*tau/20]
        self.loft([shape(*row) for row in stations],color)

    def wings(self,rows,color,tip,angle=0,x=0,skip_port=False):
        for side in SIDES:
            if not (skip_port and side==-1):
                self.foil(rows[:-1],color,side,angle,x)
            # Replace the end of the wing with contrasting fabric, no overlay.
            seam=np.array(rows[-2],float)
            seam[0]+=.003
            self.foil([seam,rows[-1]],tip,side,angle,x)
            for k,(a,b) in enumerate(zip(rows[:-2],rows[1:-1])):
                for t in (.15,.79):
                    def mark(q):
                        s,z,c,h,y=q
                        f=h*(1-(1-2*t)**2)**.5
                        return (x+side*(s*cos(angle)-f*sin(angle)),y+s*sin(angle)+f*cos(angle),z+c*t)
                    self.rod(mark(a),mark(b),.009 if t>.5 else .007,INK,5)

    def register(self,text,rows,start,width,depth,paint):
        """Straight-stroke 1930s registration painted along the wing camber."""
        glyphs={'N':'6028','X':'08 26','2':'01254678','1':'147 31 678','6':'2103678543',
                'H':'06 28 35','G':'210367854','-':'35','A':'63012 28 35','C':'2103678',
                'S':'210345876','F':'6012 34','B':'601543 45876'}
        def pos(index,g):
            i,j=divmod(int(g),3)
            x=start+width*(index+(j-1)*.34)
            z0,c,h,y=(np.interp(abs(x),[row[0] for row in rows],[row[k] for row in rows]) for k in range(1,5))
            v=.47+(i-1)*.5*depth/c
            return (x,y+h*(1-(1-2*v)**2)**.5+.009,z0+c*v)
        for k,ch in enumerate(text):
            for stroke in glyphs[ch].split():
                for a,b in zip(stroke,stroke[1:]):
                    self.rod(pos(k,a),pos(k,b),width*.064,paint,6)

    def fin(self,x,y,z,h,c,color,trim):
        rows=[(0,z,c,.073,y),(.37*h,z+.13*c,.89*c,.06,y),
              (.79*h,z+.34*c,.66*c,.043,y),(.94*h,z+.49*c,.42*c,.03,y),
              (h,z+.63*c,.15*c,.014,y)]
        self.foil(rows,color,1,pi/2,x)
        self.rod((x,y+.05,z+c),(x,y+.74*h,z+c),.029,trim)

    def gear(self,s,y,z,r,mount,color,spat=False):
        # Wheel axles have their own transforms for the flight rig.
        for sign in SIDES if s else [1]:
            x=sign*s
            self.node('gear_'+(('L' if x<0 else 'R') if s else 'tail'),(x,r,z))
            for mx,mz in mount:
                self.rod((x,r,z),(sign*mx,y,mz),.048 if s else .028,color)
                mid=np.array([x,r,z])*.41+np.array([sign*mx,y,mz])*.59
                self.rod(mid,(sign*mx,y,mz),.068 if s else .041,SILVER)
                end=mid*.9+np.array((x,r,z))*.1
                self.rod(mid,end,.074 if s else .047,INK)
            self.rod((x,r,z),(x,r+.34*r,z),.086 if s else .038,SILVER)
            for scale,depth,col in [(1,.29,BLACK),(.65,.31,INK),(.48,.33,PEARL),(.26,.36,color),(.12,.38,GOLD)]:
                self.rod((x-depth*r,r,z),(x+depth*r,r,z),r*scale,col,24)
            if spat:
                self.body([(z-1.42*r,.04,.05,r*1.6),(z-.65*r,.47*r,.76*r,r*1.59),
                           (z+.32*r,.54*r,.87*r,r*1.59),(z+2*r,.035,.04,r*1.63)],color,x,16)
        self.node('airframe')

    def prop(self,x,y,z,r,count=2,phase=.65,reverse=False,spinner=SILVER):
        self.node('propeller_'+('R' if x>0 or reverse else 'L'),(x,y,z))
        for i in range(count):
            angle=phase+i*tau/count
            u,v=cos(angle),sin(angle)
            def row(s,w,pitch):
                return [(x+r*(s*u-w*v*cos(a)), y+r*(s*v+w*u*cos(a)),
                         z+r*w*(.25*sin(a)+pitch*cos(a))) for a in np.arange(10)*tau/10]
            self.loft([row(.04,.023,.8),row(.33,.06,.58),row(.74,.055,.23),row(.91,.042,.14)],INK)
            self.loft([row(.912,.042,.14),row(1,.018,.08)],GOLD)
        self.rod((x,y,z-.076),(x,y,z+.065),r*.123,spinner,20)
        self.node('airframe')

    def cabin(self,x,y,z,length,w,h,trim):
        # Glazing and separate curved structural bows.
        profiles=[(0,.52,.06),(.21,.97,.85),(.36,1,1),(.67,.97,.93),(.84,.72,.68),(1,.19,.04)]
        self.body([(z+t*length,w*b,h*c,y) for t,b,c in profiles],GLASS,x)
        for t,b,c in profiles[1:-1]:
            arc=[(x+(w*b+.008)*cos(a),y+(h*c+.008)*sin(a),z+t*length) for a in np.arange(11)*pi/10]
            for a,bp in zip(arc,arc[1:]):
                self.rod(a,bp,.018,trim,6)
        for (t,b,c),(d,e,f) in zip(profiles,profiles[1:]):
            self.rod((x,y+h*c+.012,z+t*length),(x,y+h*f+.012,z+d*length),.018,trim)
            for s in SIDES:
                self.rod((x+w*s*b,y,z+t*length),(x+w*s*e,y,z+d*length),.025,trim)

    def radial(self,x,y,z,r):
        self.rod((x,y,z),(x,y,z+.18),r,INK,28)
        for a in np.arange(9)*tau/9:
            self.rod((x,y,z),(x+.82*r*cos(a),y+.82*r*sin(a),z-.015),r*.123,SILVER)
        self.rod((x,y,z-.14),(x,y,z),r*.36,BLACK,18)

    def paint(self, z, height, size, *, outer=0, wing=False):
        """Reassign original skin triangles, never stack a decal over the enamel.
        Call immediately after generating the target panel. A wing uses X,Z
        instead of Z,Y and a nacelle uses only the outboard half of the cowling.
        """
        p,n,c,f = self.active[-1]
        x,y,d = p.T
        if wing:
            u,v = x-height,d-z
            visible = n[:,1] > .25
        else:
            u,v = -np.sign(x)*(d-z),height-y
            visible = (np.sign(x)*n[:,0] > .19) & (abs(x)>outer)
        uv = .5 + np.column_stack((u,v)) * (360/512/size)
        # Reject faces outside the image including its gutter. One layer,
        # continuous normals and identical vertices along all material seams.
        poly=uv[f]
        paint=visible[f].any(axis=1) & (poly.max(axis=1)>0).all(axis=1) & (poly.min(axis=1)<1).all(axis=1)
        assert paint.any()
        self.active[-1]=(p,n,c,f[~paint])
        unique,ids=np.unique(f[paint].flatten(),return_inverse=True)
        self.parts.setdefault('nose_art',((0,0,0),[]))[1].append(
            (p[unique],n[unique],uv[unique],ids.reshape(-1,3)))

    def export(self,filename):
        doc=dict(asset={'version':'2.0','generator':'Brodyaga • hangar'},scene=0,
                 scenes=[{'nodes':[]}],nodes=[],meshes=[],accessors=[],bufferViews=[],
                 materials=[dict(name='Hangar enamel',pbrMetallicRoughness={'metallicFactor':.08,'roughnessFactor':.67})])
        art = Path(filename).stem.removeprefix('hangar_')
        png = (OUT.parents[1]/'workshop/poster/paint'/f'{art}.png').read_bytes()
        doc['images']=[dict(bufferView=0,mimeType='image/png')]
        doc['textures']=[dict(source=0,sampler=0)]
        doc['samplers']=[dict(wrapS=33071,wrapT=33071)]
        doc['bufferViews'].append(dict(buffer=0,byteLength=len(png)))
        doc['materials'].append(dict(name='Hangar paint',pbrMetallicRoughness={
            'baseColorTexture':{'index':0},'metallicFactor':.08,'roughnessFactor':.67}))
        buf=bytearray(png+b'\0'*(-len(png)%4))
        def add(a,typ,component=5126):
            a=np.asarray(a,dtype='<f4' if component==5126 else '<u4')
            i=len(doc['accessors'])
            doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes))
            entry=dict(bufferView=len(doc['bufferViews'])-1,componentType=component,count=len(a),type=typ)
            if typ=='VEC3':
                entry.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
            doc['accessors'].append(entry)
            buf.extend(a.tobytes())
            return i
        for i,(name,(origin,items)) in enumerate(self.parts.items()):
            positions,normals,colors,indices=zip(*items)
            offsets=np.cumsum([0]+[len(p) for p in positions[:-1]])
            idx=np.concatenate([f+o for f,o in zip(indices,offsets)]).ravel()
            attrs={'POSITION':add(np.vstack(positions)-origin,'VEC3'),
                   'NORMAL':add(np.vstack(normals),'VEC3')}
            painted=name=='nose_art'
            if painted:
                attrs['TEXCOORD_0']=add(np.vstack(colors),'VEC2')
            else:
                attrs['COLOR_0']=add(np.vstack(colors),'VEC3')
            doc['meshes'].append(dict(name=name,primitives=[dict(attributes=attrs,indices=add(idx,'SCALAR',5125),material=int(painted))]))
            doc['nodes'].append(dict(name=name,mesh=i,translation=list(origin)))
            doc['scenes'][0]['nodes'].append(i)
        doc['buffers']=[dict(byteLength=len(buf))]
        js=json.dumps(doc,separators=(',',':')).encode()
        js+=b' '*(-len(js)%4)
        pack=struct.pack
        raw=pack('<4sIIII',b'glTF',2,28+len(js)+len(buf),len(js),0x4e4f534a)+js+pack('<II',len(buf),0x004e4942)+buf
        (OUT/filename).write_bytes(raw)
        print(filename,len(raw))


def bugatti():
    f=Frame()
    f.body([(-3.53,.217,.217,1.52),(-3,.312,.336,1.54),(-2.2,.39,.45,1.57),(-1,.47,.554,1.58),
            (.27,.484,.6,1.6),(1.6,.392,.493,1.66),(2.62,.26,.33,1.76),(3.62,.141,.196,1.9),(3.884,.036,.042,1.94)],BLUE)
    f.paint(-2.01,1.517,.603)
    f.cabin(0,1.87,-2.62,3.35,.383,.592,PEARL)
    f.wings([(0,-1.34,2.88,.201,1.31),(1.21,-1.26,2.37,.157,1.35),
             (3.4,-1.28,1.08,.091,1.47),(3.96,-1.22,.71,.06,1.52),(4.115,-1.09,.358,.028,1.54)],BLUE,PEARL)
    f.wings([(0,2.34,1.47,.1,1.81),(1.34,3.21,.649,.048,1.81),(1.57,3.45,.31,.02,1.81)],BLUE,CREAM,.53)
    f.foil([(0,2.62,1.18,.091,1.86),(.57,3.02,.85,.063,1.86),(1.24,3.46,.354,.026,1.86)],BLUE,1,-pi/2)
    for s in SIDES:
        for i in range(6):
            z=.65+i*.156
            f.rod((s*(.47-i*.011),1.73,z),(s*(.497-i*.011),1.73,z+.05),.053,INK)
        f.rod((s*.44,1.68,-1.615),(s*.48,1.71,.29),.014,PEARL)
    f.body([(-3.86,.02,.02,1.52),(-3.78,.125,.125,1.52),(-3.54,.21,.21,1.52)],PEARL)
    f.prop(0,1.52,-3.608,1.12,phase=.33)
    f.prop(0,1.52,-3.422,1.12,phase=1.9,reverse=True)
    f.gear(1.14,1.33,-.74,.301,[(1.18,-.61),(.89,.01)],BLUE,True)
    f.gear(0,.88,3.6,.12,[(0,3.58)],INK)
    f.export('hangar_bugatti.glb')


def stipa():
    f=Frame()
    # Open annular shell; follow the return path along the inside of the duct.
    y=1.61
    def tube(profile,c):
        f.loft([[(r*cos(a),y+r*sin(a),z) for a in np.arange(48)*tau/48] for z,r in profile],c,True)
    tube([(-2.65,.956),(-2.61,1.037),(-2.32,1.125),(-1.66,1.173),(-.58,1.12),
          (1.3,.926),(2.47,.72),(2.54,.678),(2.42,.657),(.1,.721),(-1.56,.772),(-2.45,.834),(-2.64,.895)],GOLD)
    f.paint(-1.229,1.94,.786)
    tube([(-2.681,.917),(-2.663,.996),(-2.558,1.087),(-2.34,1.133),(-2.35,1.095),(-2.6,.89)],BLUE)
    tube([(-2.35,.862),(-1.55,.784),(.1,.736),(2.4,.677),(2.56,.69),(2.49,.648),(-1.5,.75),(-2.4,.812)],INK)
    f.wings([(0,-1.13,2.48,.15,1.54),(3.58,-1.13,2.45,.13,1.67),
             (6.28,-1.12,2.23,.106,1.8),(6.88,-.99,1.78,.086,1.83),(7.15,-.54,.86,.036,1.85)],GOLD,BLUE)
    f.body([(-1.98,.058,.094,2.67),(-1.31,.298,.24,2.71),(.58,.266,.33,2.56),(1.84,.048,.095,2.44)],BLUE)
    for z in (-1.22,-.38):
        f.body([(z-.27,.06,.02,2.941),(z,.219,.045,2.915),(z+.24,.08,.04,2.89)],BLACK)
        f.rod((0,2.86,z+.17),(0,3.08,z+.21),.106,WOOD)
        f.cabin(0,2.91,z-.42,.255,.19,.218,PEARL)
    f.fin(0,2.15,1.716,1.33,1.62,BLUE,GOLD)
    f.wings([(0,2.19,1.09,.068,y),(1.94,2.31,.89,.061,y),(2.3,2.48,.42,.033,y)],BLUE,GOLD)
    f.box((0,y-.09,2.91),(.065,1.62,.74),BLUE)
    for s in SIDES:
        for v in [-1,1]:
            f.rod((0,y,-2.34),(s*.683,y+v*.551,-2.42),.038,SILVER)
        f.rod((s*.62,.72,-.3),(s*3.1,1.612,.15),.026,INK)
        f.rod((s*.97,y-.1,-2.53),(s*5.45,1.81,-.73),.016,INK)
    f.box((0,y,-2.04),(.43,.58,.86),INK)
    for i in range(6):
        f.rod((-.242,y-.18+i*.068,-2.475),(.242,y-.18+i*.068,-2.475),.017,SILVER)
    for z,r in [(-1.68,1.177),(-.58,1.123),(1.3,.929)]:
        tube([(z-.023,r+.007),(z+.023,r+.007),(z+.023,r-.011),(z-.023,r-.011)],'b5732d')
    for s in SIDES:
        for j in range(8):
            z=-1.60+j*.119
            r=1.173-(z+1.66)*.049
            f.rod((s*(r*r-.772**2)**.5,2.382,z),
                  (s*(r*r-.859**2)**.5,2.469,z+.057),.019,'814323')
    f.prop(0,y,-2.624,.83,phase=1.2,spinner=WOOD)
    f.gear(.847,1.01,-1.08,.245,[(.87,-1.47),(.84,.04)],BLUE,True)
    f.gear(0,.98,2.1,.139,[(0,1.7),(0,2.1)],INK)
    f.export('hangar_stipa.glb')


def avion():
    f=Frame()
    rows=[(0,-2.61,3.33,.483,1.46),(.91,-2.5,3.21,.413,1.46),
             (2.51,-1.79,2.28,.221,1.53),(4.12,-1.11,1.43,.123,1.62),
             (4.53,-.94,1.06,.08,1.64),(4.648,-.73,.54,.037,1.65)]
    f.foil(rows[:-1],PEARL,-1)
    f.paint(-.978,-1.69,1.37,wing=True)
    f.wings(rows,PEARL,RED,skip_port=True)
    f.register('NX216H',rows,1.52,.493,.79,INK)
    for s in SIDES:
        x=s*.48
        f.body([(-1.74,.13,.04,1.873),(-1.47,.29,.098,1.876),(-1.06,.29,.105,1.877),(-.89,.12,.046,1.89)],INK,x)
        f.cabin(x,1.924,-1.93,.48,.246,.235,SILVER)
        f.rod((x,1.87,-1.03),(x,2.05,-.91),.148,WOOD)
        f.rod((s*1.35,1.58,-.12),(s*1.24,2.15,3.21),.062,INK)
        f.rod((s*1.35,1.38,.05),(s*1.24,2.05,3.14),.031,SILVER)
        for k in SIDES:
            f.foil([(0,2.31,1.1,.057,2.08),(.426,2.42,.93,.04,2.08),(.69,2.72,.431,.027,2.08)],RED,1,k*pi/2,1.241*s)
        f.rod((s*1.323,1.632,.26),(-s*1.24,2.141,2.85),.011,SILVER)
    f.wings([(0,2.57,.82,.055,2.12),(1.15,2.62,.748,.042,2.12),(1.28,2.72,.455,.027,2.12)],PEARL,RED)
    f.body([(-2.47,.11,.1,1.46),(-1.04,.302,.383,1.58),(.392,.295,.324,1.53),(.839,.123,.123,1.5)],SILVER)
    f.prop(0,1.5,.902,1.021,phase=.82,spinner=WOOD)
    f.gear(1.08,1.53,-1.43,.28,[(1.08,-1.27),(.51,-.24)],INK,True)
    f.gear(0,2.09,3.19,.114,[(0,2.93)],INK)
    f.export('hangar_avion.glb')


def queen():
    f=Frame()
    f.body([(-3.41,.295,.418,1.66),(-3.1,.375,.511,1.66),(-2.31,.421,.532,1.67),
            (-1,.422,.507,1.65),(.64,.36,.431,1.67),(2.43,.17,.252,1.65),(3.36,.063,.149,1.65)],GOLD,exponent=.64)
    f.paint(-1.959,1.666,.727)
    f.body([(-3.57,.176,.21,1.71),(-3.43,.329,.461,1.67),(-3.14,.391,.538,1.66),(-2.37,.439,.536,1.67)],INK)
    f.box((0,1.43,-3.491),(.39,.248,.17),BLACK)
    for i in range(5):
        f.rod((-.171,1.331+i*.049,-3.58),(.171,1.331+i*.049,-3.58),.011,SILVER)
    for s in SIDES:
        f.rod((s*.364,2.095,-2.61),(s*.07,1.803,3.3),.038,INK)
        f.rod((s*.281,1.308,-3.04),(s*.401,1.16,-1.69),.046,WOOD)
        f.rod((s*.36,2,-1.63),(s*.55,3.188,-2.18),.034,INK)
        f.rod((s*.355,2,-.37),(s*.54,3.185,-1.02),.034,INK)
    f.cabin(0,2.104,-1.16,.378,.281,.257,INK)
    f.body([(-.909,.14,.064,2.15),(-.66,.301,.104,2.138),(-.253,.138,.059,2.127)],INK)
    f.body([(-.23,.2,.08,2.132),(.18,.257,.117,2.098),(1.58,.11,.08,1.926)],WOOD)
    for up in (0,1):
        y=1.28+1.93*up
        z=-1.582-.58*up
        f.wings([(0,z,1.55,.089,y),(.63,z,1.55,.088,y),(3.31,z+.434,1.48,.085,y+.12),
                 (4.166,z+.57,1.43,.072,y+.156),(4.47,z+.77,.95,.04,y+.17)],GOLD,INK)
        for s in SIDES:
            for i in range(12):
                x=.86+i*.27
                a=z+.16*(x-.63)
                f.rod((x*s,y+.048+.044*(x-.63),a+.155),(x*s,y+.045+.044*(x-.63),a+1.34),.014,'cf8325')
    for s in SIDES:
        for i in (0,.97):
            a=(s*3.23,1.404,-.958+i)
            b=(s*3.25,3.33,-1.53+i)
            f.rod(a,b,.042,INK)
            f.rod(a,(s*.574,3.21,-1.96+i),.012,SILVER)
            f.rod(b,(s*.492,1.3,-1.371+i),.012,INK)
        for r,col,h in [(.458,INK,0),(.295,CREAM,.009),(.14,RED,.018)]:
            f.rod((s*3.169,3.386+h,-1.013),(s*3.169,3.427+h,-1.013),r,col,28)
    # Narrow tricolour on each side of the fin.
    for side in SIDES:
        for i,col in enumerate((RED,CREAM,BLUE)):
            f.box((side*.057,2.25,2.95+i*.102),(.021,.515,.101),col)
    f.fin(0,1.642,2.11,1.319,1.55,GOLD,INK)
    f.wings([(0,2.124,1.37,.072,1.64),(1.3,2.42,.97,.05,1.64),(1.69,2.812,.387,.025,1.64)],GOLD,INK)
    f.prop(0,1.73,-3.592,1.016,phase=1.09,spinner=WOOD)
    f.gear(.904,1.28,-1.473,.307,[(.29,-1.878),(.48,-.348)],INK)
    f.rod((-.966,.307,-1.473),(.966,.307,-1.473),.045,INK)
    f.gear(0,1.57,3.13,.124,[(0,2.317),(0,3.07)],INK)
    f.export('hangar_queen.glb')


def comet():
    f=Frame()
    f.body([(-4.419,.071,.089,1.747),(-4.04,.265,.253,1.756),(-3.06,.371,.4,1.72),
            (-1.633,.427,.534,1.68),(.34,.453,.521,1.691),(1.49,.417,.487,1.692),
            (2.68,.286,.376,1.67),(4.21,.097,.171,1.652)],RED)
    f.cabin(0,1.998,-.568,2.63,.37,.548,RED)
    rows=[(0,-2.256,3.34,.251,1.387),(1.942,-1.951,2.812,.219,1.461),
             (5.71,-.715,1.259,.096,1.691),(6.48,-.397,.875,.062,1.737),
             (6.703,-.169,.43,.031,1.748)]
    f.wings(rows,RED,CREAM)
    f.register('G-ACSS',rows,-5.944,.55,.72,CREAM)
    for side in SIDES:
        x=side*1.942
        f.body([(-3.466,.187,.178,1.545),(-3.28,.32,.422,1.477),(-2.89,.36,.57,1.412),
                (-1.734,.41,.553,1.372),(-.428,.262,.312,1.351),(.41,.067,.088,1.322)],RED,x)
        f.paint(-2.557,1.518,.768,outer=1.942)
        f.body([(-3.957,.021,.021,1.635),(-3.72,.123,.123,1.635),(-3.43,.187,.187,1.635)],SILVER,x)
        f.prop(x,1.635,-3.507,1.122,phase=.62+.13*side,spinner=PEARL)
        f.box((x,1.323,-3.311),(.379,.226,.041),INK)
        for i in range(6):
            f.rod((x+side*.343,1.086,-2.945+i*.114),(x+side*.397,1.086,-2.86+i*.114),.033,INK)
        for a,b in zip([(-3.86,.305),(-1.5,.435),(.37,.451),(1.61,.426),(2.69,.289)],
                       [(-1.5,.435),(.37,.451),(1.61,.426),(2.69,.289),(3.92,.149)]):
            f.rod((a[1]*side,1.756,a[0]),(b[1]*side,1.756,b[0]),.037,CREAM)
        f.rod((side*.36,1.515,1.11),(side*.148,1.515,3.47),.02,GOLD)
    f.fin(0,1.59,2.495,1.41,1.925,RED,CREAM)
    f.wings([(0,2.705,1.562,.075,1.63),(1.82,3.203,.8,.049,1.69),(2.19,3.482,.383,.03,1.706)],RED,CREAM)
    for s in SIDES:
        f.rod((s*.025,2.668,3.793),(s*.064,2.668,3.793),.222,CREAM,30)
        for x1,y1,x2,y2 in [(0,1,1,1),(1,1,1,-1),(0,0,1,0),(0,-1,1,-1),
                              (1.55,1,1.55,0),(1.55,0,2.55,0),(2.55,1,2.55,-1)]:
            f.rod((s*.073,2.668+y1*.098,3.793-s*(x1-1.25)*.096),
                  (s*.073,2.668+y2*.098,3.793-s*(x2-1.25)*.096),.016,INK)
    f.gear(1.942,1.101,-1.683,.367,[(1.942,-1.85),(1.942,-.81)],RED)
    f.gear(0,1.513,3.957,.15,[(0,3.39),(0,3.94)],INK)
    f.export('hangar_comet.glb')


def burnelli():
    # 2/3 size adaptation of the UB-14. The cabin itself has an aerofoil section.
    f=Frame()
    f.body([(-3.8,.791,.341,1.88),(-3.49,1.256,.707,1.851),(-2.46,1.565,.858,1.87),
            (-.63,1.61,.836,1.892),(.97,1.532,.611,2.074),(1.92,1.352,.281,2.289),
            (2.265,1.167,.078,2.36)],TEAL,n=32,exponent=.39)
    f.cabin(0,2.37,-3.659,2.233,.821,.768,PEARL)
    f.box((0,1.95,-3.82),(1.31,.26,.086),INK)
    for i in range(7):
        f.box((i*.18-.54,1.95,-3.868),(.026,.241,.021),SILVER)
    f.wings([(1.2,-2.47,3.721,.321,2.352),(1.78,-2.244,3.635,.311,2.426),
             (6.53,-.693,1.318,.116,2.62),(7.045,-.453,.892,.07,2.65),
             (7.214,-.262,.455,.027,2.665)],PEARL,TEAL)
    for s in SIDES:
        x=1.301*s
        f.body([(-4.026,.488,.492,1.969),(-3.947,.56,.56,1.969),(-3.433,.561,.563,1.957),
                (-2.699,.528,.543,1.959),(-1.845,.436,.469,1.978),(.383,.253,.227,2.201),
                (4.103,.081,.099,2.42)],SILVER,x)
        f.paint(-3.42,1.951,.884,outer=1.301)
        f.radial(x,1.971,-4.075,.498)
        f.prop(x,1.971,-4.353,1.093,3,.04+s*.39,spinner=TEAL)
        f.fin(x,2.31,3.035,1.017,1.432,TEAL,CREAM)
        f.foil([(0,3.134,1.318,.069,2.395),(.712,3.37,1.068,.048,2.395),
                (.895,3.622,.613,.023,2.395)],TEAL,1,-pi/2,x)
        f.rod((x,2.55,1.43),(-x,2.455,3.7),.018,INK)
        for j in range(5):
            z=-1.899+j*.55
            xx=s*(1.642-abs(z+.66)*.057)
            f.box((xx,2.029,z),(.124,.382,.387),CREAM)
            f.box((xx+s*.07,2.029,z),(.034,.294,.307),GLASS)
        f.rod((s*1.585,1.68,-2.311),(s*1.61,1.72,.583),.043,GOLD)
        f.rod((s*1.74,2.429,-1.41),(s*3.401,2.581,-.97),.032,TEAL)
    f.wings([(0,3.34,1.078,.074,2.432),(1.164,3.421,.918,.05,2.432),(1.347,3.524,.659,.034,2.432)],PEARL,TEAL)
    f.gear(1.22,1.384,-.059,.341,[(1.18,-.863),(1.25,.25)],SILVER)
    f.gear(0,1.55,-3.624,.234,[(0,-3.416),(0,-2.857)],TEAL)
    f.export('hangar_burnelli.glb')


if __name__ == '__main__':
    for build in (bugatti, avion, stipa, queen, burnelli, comet):
        build()
