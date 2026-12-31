from lib import *
import bmesh
def velvet(c): 
    k=('v',c)
    import lib
    if k in lib._m: return lib._m[k]
    m=bpy.data.materials.new('v'); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); I=b.inputs
    I['Base Color'].default_value=hexc(c); I['Roughness'].default_value=.75; I['Sheen Weight'].default_value=.9; I['Sheen Roughness'].default_value=.35; I['Sheen Tint'].default_value=hexc(c); lib._m[k]=m; return m
def gold(): return mat('#e2a63a',.22,0,0,0,1)
def chrome(): return mat('#d9dde2',.16,0,0,0,1)
def fur(c): return mat(c,.78,.08,0)
def lid(p,r,c,down,tilt=0,yaw=0,low=False):
    """half shell over an eyeball; down = how far it closes in degrees (90 is shut)"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,location=p); o=bpy.context.object; bm=bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if (v.co.z>.001 if low else v.co.z<-.001)],context='VERTS'); bm.to_mesh(o.data); bm.free(); o.scale=(r*1.1,)*3
    o.rotation_euler=(math.radians(-down if low else down),math.radians(tilt),math.radians(yaw)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.12; return fin(o,c)
def eyeball(x,y,z,r,iris,skin,down=35,tilt=0,look=(0,0),shut=False,low=12):
    ball((x,y,z),r,mat('#f6f1e6',.12,.05,1)); lx,lz=look; d=Vector((lx-x*.12,-1,lz)).normalized()
    a=d*r*.93; ball((x+a.x,y+a.y,z+a.z),(r*.50,r*.16,r*.50),mat(iris,.12,0,1)); a=d*r*1.03; ball((x+a.x,y+a.y,z+a.z),(r*.25,r*.08,r*.25),mat('#0c0a0d',.05,0,1)); a=d*r*1.10; ball((x+a.x-r*.16,y+a.y,z+a.z+r*.17),r*.075,mat('#ffffff',.1,0,0,3))
    lid((x,y,z),r,skin,88 if shut else down,tilt); lid((x,y,z),r,skin,80 if shut else low,-tilt*.3,0,True)
def night(e=1.0):
    world('#6a5a58',.5); area((-3.2,-5,4.2),(0,0,1.6),640*e,2.4,'#ffe2bd'); area((4.8,-2.2,2.6),(0,0,1.6),130*e,2.5,'#ff9a62'); area((3.4,3.6,4),(0,0,1.8),620*e,1.8,'#ff8a3d'); area((-3.6,3.2,3.2),(0,0,1.8),560*e,1.8,'#5fd0c8')

TORSO=[None]
def patch(pts,c,off=.012,th=.02,cuts=5,on=None):
    """cloth cut from a flat outline (x,z) and pressed onto the front of the body"""
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); T=(on or TORSO[0]).evaluated_get(dg); iv=T.matrix_world.inverted(); me=bpy.data.meshes.new('q'); bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,-3,z)) for x,z in pts]); bmesh.ops.triangulate(bm,faces=[f]); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=cuts,use_grid_fill=True); dead=[]
    for v in bm.verts:
        hit,p,n,_=T.ray_cast(iv@v.co,Vector((0,1,0)))
        if hit and n.y<-.12: v.co=T.matrix_world@(p+n*off)
        else: dead.append(v)
    bmesh.ops.delete(bm,geom=dead,context='VERTS'); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('q',me); bpy.context.collection.objects.link(o)
    d=o.modifiers.new('d','SOLIDIFY'); d.thickness=th; d.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=th*.35; b.segments=2; b.limit_method='ANGLE'; me.materials.append(M(c))
    for p in me.polygons: p.use_smooth=True
    return o
def strip(x0,z0,x1,z1,w,c,off=.006,th=.008):
    n=6; dx,dz=x1-x0,z1-z0; l=math.hypot(dx,dz); nx,nz=-dz/l*w/2,dx/l*w/2; return patch([(x0+nx,z0+nz),(x1+nx,z1+nz),(x1-nx,z1-nz),(x0-nx,z0-nz)],c,off,th,7)
