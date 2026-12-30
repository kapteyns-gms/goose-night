import bpy, math, random
from mathutils import Vector
def hexc(h):
    h=h.lstrip('#'); h=h if len(h)==6 else ''.join(x*2 for x in h); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
_m={}
def mat(c,rough=.42,sss=.12,coat=.25,emit=0,metal=0,trans=0,alpha=1):
    k=(c,rough,sss,coat,emit,metal,trans,alpha)
    if k in _m: return _m[k]
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); I=b.inputs
    I['Base Color'].default_value=hexc(c); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(1,.5,.4); I['Subsurface Scale'].default_value=.12
    I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.18; I['Transmission Weight'].default_value=trans; I['Alpha'].default_value=alpha
    if emit: I['Emission Color'].default_value=hexc(c); I['Emission Strength'].default_value=emit
    _m[k]=m; return m
def M(c): return c if not isinstance(c,str) else mat(c)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()
def fin(o,c,smooth=True):
    if c is not None: o.data.materials.clear(); o.data.materials.append(M(c))
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def rot(r): return tuple(math.radians(a) for a in r)
def ball(p,s,c,r=(0,0,0),seg=40):
    if not isinstance(s,(tuple,list)): s=(s,s,s)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=p,rotation=rot(r)); o=bpy.context.object; o.scale=s; return fin(o,c)
def box(p,s,c,bev=.06,r=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot(r)); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(s)*.49); b.segments=5
    return fin(o,c)
def cyl(p,rad,h,c,r=(0,0,0),r2=None,bev=.04,v=48):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=rad,radius2=rad if r2 is None else r2,depth=h,location=p,rotation=rot(r)); o=bpy.context.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=min(bev,h*.45,rad*.45); b.segments=5; b.limit_method='ANGLE'; b.angle_limit=.6
    return fin(o,c)
def torus(p,R,r_,c,r=(0,0,0),s=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r_,major_segments=64,minor_segments=24,location=p,rotation=rot(r)); o=bpy.context.object; o.scale=s; return fin(o,c)
def tube(pts,rad,c,radii=None,closed=False):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=rad; cu.bevel_resolution=8; cu.use_fill_caps=True; cu.resolution_u=16
    s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=min(4,len(pts)); s.use_cyclic_u=closed
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); cu.materials.append(M(c))
    for i in (0,-1):
        rr=rad*(radii[i] if radii else 1)
        if not closed: ball(pts[i],rr,c,seg=24)
    return o
def blob(parts,c,vox=.03,smooth=8):
    """melt several primitives into one soft clay shape"""
    bpy.context.view_layer.update()
    objs=[]
    for o in parts:
        o.select_set(False)
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:
        o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.convert(target='MESH')
        o.select_set(True)
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); o=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.iterations=smooth; s.factor=.6
    return fin(o,c)
def poly(pts,depth,c,p=(0,0,0),r=(90,0,0),bev=.03):
    """extruded flat outline, drawn in x/z"""
    cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth/2; cu.bevel_depth=bev; cu.bevel_resolution=5
    s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for i,q in enumerate(pts): s.points[i].co=(q[0],q[1],0,1)
    o=bpy.data.objects.new('p',cu); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=rot(r); cu.materials.append(M(c)); return o
def star(R,r_,n=5): return [((R if i%2==0 else r_)*math.sin(i*math.pi/n),(R if i%2==0 else r_)*math.cos(i*math.pi/n)) for i in range(2*n)]
def heart(s): 
    out=[]
    for i in range(48):
        t=i/48*2*math.pi; out.append((s*16*math.sin(t)**3/16,s*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16))
    return out
def heart3(p,s,c,d=.35):
    """plump heart facing the viewer"""
    x,y,z=p; m=M(c); return blob([ball((x-s*.42,y,z+s*.28),(s*.56,s*d,s*.52),m,(0,-38,0)),ball((x+s*.42,y,z+s*.28),(s*.56,s*d,s*.52),m,(0,38,0)),ball((x-s*.2,y,z-s*.18),(s*.34,s*d,s*.72),m,(0,-42,0)),ball((x+s*.2,y,z-s*.18),(s*.34,s*d,s*.72),m,(0,42,0))],m,s*.06,4)
def area(p,t,e,size,c='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=hexc(c)[:3]; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=p
    o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def point(p,e,c='#ffffff',size=.2):
    l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=hexc(c)[:3]; l.shadow_soft_size=size; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=p; o.visible_camera=False; return o
def world(c,s=1.0):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); b.inputs[0].default_value=hexc(c); b.inputs[1].default_value=s
def sky(stops,s=1.0):
    """vertical gradient seen by the camera and lighting the scene; stops are (screen height 0-1, colour)"""
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; L=w.node_tree.links; b=next(x for x in n if x.type=='BACKGROUND')
    tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); cr=n.new('ShaderNodeValToRGB'); L.new(tc.outputs['Window'],sp.inputs[0]); L.new(sp.outputs[1],cr.inputs[0]); L.new(cr.outputs[0],b.inputs[0]); b.inputs[1].default_value=s
    e=cr.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for i,(p,c) in enumerate(stops): e[i].position=p; e[i].color=hexc(c)
def camera(p,t,lens=60,ortho=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); c.lens=lens
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    bpy.context.scene.camera=o; return o
def studio(e=1.0):
    world('#cfe0ff',.55); area((-3.5,-4.5,5.5),(0,0,1),330*e,3.5,'#fff1e0'); area((4.5,-3,2.5),(0,0,1),110*e,3,'#ffd0e6'); area((2.5,4,4.5),(0,0,1.2),300*e,2.5,'#d8e6ff'); area((-3,3.5,2),(0,0,1),120*e,2,'#ffe3c0')
def render(path,w,h,samples=40,transparent=True,exposure=0):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=6; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent; s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.exposure=exposure
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if transparent else 'RGB'; s.render.filepath=path; bpy.ops.render.render(write_still=True)
