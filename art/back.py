import sys,os; sys.path.insert(0,'.'); from lib2 import *
def slats(y,z0,z1,c1,c2,x0=-12,x1=12,w=.5):
    n=int((x1-x0)/w)
    for i in range(n): box((x0+(i+.5)*w,y+(i%2)*.06,(z0+z1)/2),(w*.94,.16,z1-z0),mat(c1 if (i*7)%3 else c2,.42,0,.35),.03)
def disco(p,r):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=22,radius=r,location=p); o=bpy.context.object; o.data.materials.append(mat('#e8e4dc',.08,0,0,0,1)); o.data.materials.append(mat('#0f0d0d',.6)); m=o.modifiers.new('w','WIREFRAME'); m.thickness=r*.022; m.use_replace=False; m.material_offset=1
    random.seed(4)
    for v in o.data.vertices: v.co*=1+random.uniform(-.012,.012)
    cyl((p[0],p[1],p[2]+r+1.5),.02,3,mat('#0f0d0d'),bev=0)
def spot(p,t,e,ang=30,c='#fff',size=.3,blend=.6):
    l=bpy.data.lights.new('s','SPOT'); l.energy=e; l.spot_size=math.radians(ang); l.spot_blend=blend; l.color=hexc(c)[:3]; l.shadow_soft_size=size; o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def pendant(x,y,z,c,s=1):
    cyl((x,y,z+2.5),.015,4.4,mat('#0f0d0d'),bev=0); ball((x,y,z),(.42*s,.42*s,.30*s),mat(c,.25,0,.8)); cyl((x,y,z-.24*s),.34*s,.10*s,mat('#ffe2ae',.3,0,0,7)); point((x,y,z-.6*s),70*s,'#ffc27a',.25)
def lobby():
    world('#4a3a34',.35); slats(7,-1,11,'#4a2716','#5c3320'); box((0,3,-.5),(40,20,1),mat('#2a1510',.16,0,.8),0)
    # painted stripes sweeping across the wall
    for i,c in enumerate(('#7a1420','#d9531e','#eda52e','#f1e0bc','#1f7a78')):
        r=1.0+(4-i)*.42; R=5.7-i*.42; m=mat(c,.55,0,.15); pts=[(-12,6.86,R)]+[(-1.2+math.sin(a)*(r+.0),6.86,R-(r)+math.cos(a)*r) for a in [k*math.pi/48 for k in range(25)]]
        x=-1.2+r; pts+=[(x,6.86,-.5)]
        for k,(u,v) in enumerate(zip(pts,pts[1:])):
            d=math.hypot(v[0]-u[0],v[2]-u[2]); ang=math.degrees(math.atan2(v[2]-u[2],v[0]-u[0])); box(((u[0]+v[0])/2,6.84-.001*i-(k%2)*.006,(u[2]+v[2])/2),(d+(.03 if d<1 else .02),.05,.38),m,.0,(0,-ang,0)).data.shade_flat()
    disco((-.9,4.6,6.15),.95)
    # velvet sofa
    S=velvet('#8a3a12'); blob([box((-5.5,4.4,.55),(4.0,1.3,.55),S,.2),box((-5.5,5.0,1.25),(4.0,.5,1.3),S,.22),box((-7.5,4.4,.85),(.5,1.4,1.0),S,.2),box((-3.5,4.4,.85),(.5,1.4,1.0),S,.2)],S,.06,4)
    for x in(-6.5,-5.5,-4.5): 
        for z in(1.15,1.5): ball((x,4.70,z),.05,gold())
    for x in(-7.2,-3.8): cyl((x,3.9,.13),.05,.28,gold())
    ball((-6.6,4.2,1.15),(.42,.2,.42),mat('#1f6a66',.9,0,0),(12,10,0)); ball((-4.3,4.2,1.12),(.40,.2,.40),mat('#d99a2a',.9,0,0),(12,-14,0))
    # sideboard with a record player and speakers
    W=mat('#6b3a1e',.3,0,.5); box((4.6,5.2,.85),(5.0,1.2,1.1),W,.05); 
    for x in(2.9,4.6,6.3): box((x,4.58,.85),(1.55,.04,.9),mat('#7d4726',.3,0,.5),.02); ball((x+.55,4.53,.85),.05,gold())
    for x in(2.5,6.7): cyl((x,4.9,.15),.05,.35,gold())
    box((4.2,5.1,1.52),(1.5,1.0,.2),mat('#17120f',.25,0,.7),.04); cyl((4.05,5.05,1.65),.42,.04,mat('#0a0909',.15,0,1)); cyl((4.05,5.05,1.68),.15,.02,mat('#d9531e')); tube([(4.75,5.4,1.7),(4.72,5.1,1.75),(4.42,4.85,1.71)],.02,chrome())
    for x in(2.75,6.2): 
        box((x,5.2,2.05),(.9,.8,1.35),W,.05); 
        for z,r in((1.82,.30),(2.42,.16)): cyl((x,4.78,z),r,.05,mat('#0f0d0d',.6),(90,0,0)); torus((x,4.76,z),r,.025,chrome(),(90,0,0)); ball((x,4.76,z),r*.35,mat('#1f1a18',.3,0,.6))
    # mushroom lamp, arc lamp, plant
    cyl((5.35,5.1,1.62),.18,.35,mat('#d9531e',.2,0,.8),r2=.1); o=ball((5.35,5.1,1.95),(.42,.42,.26),mat('#ff9a4a',.3,0,.5,1.6)); point((5.35,4.5,1.9),40,'#ffa050',.2)
    pendant(7.2,3.6,5.5,'#d9531e',1.0); pendant(5.9,4.6,6.3,'#1f7a78',.85); pendant(-7.6,3.8,5.0,'#d99a2a',.9)
    P=mat('#2f5a34',.45,0,.3); cyl((-8.6,3.6,.4),.45,.9,mat('#efe0c0',.4),r2=.55); random.seed(3)
    for i in range(16): a=random.uniform(0,6.28); l=random.uniform(1.2,2.3); tube([(-8.6,3.6,.8),(-8.6+math.cos(a)*l*.3,3.6+math.sin(a)*l*.3,.8+l*.7),(-8.6+math.cos(a)*l*.7,3.6+math.sin(a)*l*.5,.8+l)],.14,P,[.3,1,.1])
    for r,c in((3.4,'#6d1a23'),(2.9,'#d9531e'),(2.3,'#eda52e'),(1.6,'#efe0c0'),(.9,'#6d1a23')): cyl((-.1,1.8,.01+(3.4-r)*.004),r,.02,mat(c,.95,0,0),bev=0,v=96).scale=(1.3,.75,1)
    spot((-3,-6,10),(-1,6,4),4600,60,'#ffd9a8',1.2); spot((2,-4,9),(-.9,4.6,6),900,14,'#ffffff'); spot((-.6,-3,8),(-.2,1.6,0),900,26,'#ffe6c0'); area((8,-4,7),(4,5,2),700,4,'#ff8a4a'); area((-9,-3,6),(-5,5,2),620,4,'#4fb8b0')
    random.seed(9)
    for i in range(70): ball((random.uniform(-8.5,8.5),6.78,random.uniform(1.8,8.5)),(.06,.01,.045),mat('#fff1d0',.4,0,0,random.choice([1.2,2,3])))
    camera((0,-13,3.4),(0,4,3.05),lens=39.5)
def quiz():
    world('#3a2830',.25); slats(8,-1,12,'#1d0f12','#251316',w=.62); box((0,3,-.5),(44,22,1),mat('#120b0d',.09,0,1),0)
    cx=-4.75
    for i,(c,e) in enumerate((('#f1e0bc',0),('#eda52e',0),('#d9531e',0),('#7a1420',0),('#1f7a78',0))):
        r=2.35+i*.72; y=5.2+i*.28
        def band(R,w,dep,m,y_):
            N=44; 
            for k in range(N): a0=math.pi*k/N; a=a0+math.pi/N/2; box((cx+math.cos(a)*R,y_,.9+math.sin(a)*R),(math.pi*(R+w/2)/N*1.04,dep,w),m,0,(0,-math.degrees(a)+90,0))
            for sx in(-1,1): box((cx+sx*R,y_,.4),(w,dep,1.0),m,0)
        band(r,.58,.7,mat(c,.35,0,.4),y); band(r-.30,.045,.74,mat('#ffb050',.3,0,0,4),y-.02)
    ball((cx,7.2,1.2),(2.6,.05,2.6),mat('#d9480c',.6,0,0,.75))
    # stage
    for r,z,c in((2.75,.10,'#1d1214'),(2.45,.28,'#4a1218')): cyl((-3.95,1.0,z),r,.2,mat(c,.12,0,1),bev=.03,v=96); torus((-3.95,1.0,z+.09),r,.025,gold(),(0,0,0))
    for i in range(44): a=i/44*2*math.pi; ball((-3.95+math.cos(a)*2.77,1.0+math.sin(a)*2.77,.10),.045,mat('#ffdfae',.3,0,0,9))
    # curtain and light columns on the right
    C=velvet('#5a1019')
    for i in range(16): tube([(3.2+i*.42,6.6-(i%2)*.2,-.2),(3.2+i*.42,6.6-(i%2)*.2,11)],.27,C)
    for x,c in((2.5,'#ff5a08'),(8.35,'#ff5a08')): box((x,5.6,3),(.16,.16,8),mat(c,.3,0,0,2.2),.03)
    for i in range(7): cyl((3.3+i*.8,4.6,8.05),.17,.4,mat('#0f0b0b',.3,0,.5),(28,0,0)); ball((3.3+i*.8,4.45,7.85),.13,mat('#ffe2ae',.3,0,0,12))
    spot((-7,-7,10),(-4,1,1),1500,30,'#ffe6c4',.8); spot((-1,1,10),(-3.95,1,0),900,34,'#fff0d8'); spot((9,-6,9),(6,6,3),1500,40,'#ff7a4a',1); spot((-10,-4,8),(-5,6,3),1700,55,'#ffcf9a',1.5); area((0,-9,6),(0,4,2),160,6,'#6fc8c0')
    camera((0,-13,3.3),(0,4,2.75),lens=39.5)
def spy():
    sky([(.2,'#5a5c60'),(.45,'#2a2b2f'),(1,'#0b0b0d')],.55); 
    ball((-5.8,24,11.2),1.5,mat('#f2f2ee',.7,0,0,2.2))
    B=['#3a3a3d','#2c2c2f','#454548','#333336']
    def block(x,y,w,h,i,lit=.25):
        box((x,y,h/2),(w,1.6,h),mat(B[i%4],.8,0,.05),.04); box((x,y,h+.05),(w+.18,1.8,.16),mat('#1c1c1f',.6),.02); n=max(1,int(w/.62)); random.seed(i*7+3)
        for a in range(n):
            for b in range(int((h-.8)/.95)):
                on=random.random()<lit; X=x-(n-1)*.31+a*.62; Z=1.25+b*.95; box((X,y-.80,Z),(.36,.06,.62),mat('#1a1a1d',.5),.01); box((X,y-.83,Z),(.27,.03,.52),mat('#f4f1e6' if on else '#0e0f12',.1,0,1,2.2 if on else 0),.0); box((X,y-.85,Z),(.27,.02,.02),mat('#1a1a1d'),0)
    for i,x in enumerate((-12,-9.9,-7.4,-5.2,5.0,7.2,9.6,12)): block(x,13,2.3,[8,9.5,7.4,8.6,9.0,7.6,9.8,8][i],i,.16)
    for i,x in enumerate((-10.4,-8.2,-6.3,6.0,8.0,10.2)): block(x,8,1.95,[6.2,7.6,5.4,5.0,7.0,6.0][i],i+9)
    for i,x in enumerate((-2.6,-.4,1.8,3.5)): block(x,19,2.4,[9,11.5,10,8.4][i],i+20,.12)
    # wet cobbles
    box((0,5,-.52),(50,34,1),mat('#0c0c0e',.05,0,1),0); random.seed(2)
    for j in range(17):
        for i in range(-13,14): g=random.choice(['#2b2b2e','#333337','#242427','#3a3a3e']); box((i*.62+(j%2)*.31,-3.4+j*.62,-.012),(.56,.56,.08),mat(g,.16,0,.9),.05)
    L=mat('#17171a',.3,0,.5)
    def lamp(x,y,s=1):
        cyl((x,y,2.4*s),.06*s,4.8*s,L,bev=0); cyl((x,y,.25*s),.2*s,.5*s,L,r2=.09*s); tube([(x,y,4.7*s),(x+.0,y,4.9*s),(x,y,5.0*s)],.05*s,L); cyl((x,y,5.15*s),.13*s,.5*s,mat('#fff8e6',.3,0,0,14),r2=.22*s,bev=0); cyl((x,y,5.5*s),.32*s,.22*s,L,r2=.04*s); point((x,y-.3,4.7*s),380*s,'#fff8ec',.2)
    lamp(-6.9,2.6); lamp(3.95,6.5,.9); lamp(-2.9,10,.85)
    # the red phone booth
    R=mat('#c4121c',.25,0,.7); x,y=1.75,4.2
    box((x,y,.09),(1.3,1.3,.18),mat('#17171a',.4),.02); box((x,y,3.05),(1.28,1.28,.34),R,.05); cyl((x,y,3.3),.5,.22,R,r2=.3)
    for sx in(-1,1):
        for sy in(-1,1): box((x+sx*.55,y+sy*.55,1.55),(.14,.14,2.9),R,.02)
    for z in(.35,.95,1.45,1.95,2.45): box((x,y-.57,z),(1.0,.06,.07 if z>.4 else .5),R,.01); box((x-.57,y,z),(.06,1.0,.07 if z>.4 else .5),R,.01); box((x+.57,y,z),(.06,1.0,.07 if z>.4 else .5),R,.01)
    for dx in(-.18,.18): box((x+dx,y-.57,1.5),(.045,.05,2.3),R,.0)
    box((x,y-.62,2.82),(.95,.05,.22),mat('#fff4e0',.3,0,0,4),.01); box((x,y+.4,1.6),(.4,.2,.6),mat('#17171a',.3,0,.6),.03); point((x,y,2.6),110,'#ffd9b8',.15); point((x,y-1.3,1.8),40,'#ff3a30',.4)
    # a parked car, dark
    K=mat('#101013',.08,0,1); blob([box((-3.6,6.4,.72),(3.5,1.4,.62),K,.25),ball((-3.5,6.4,1.15),(1.1,.62,.55),K),ball((-2.1,6.0,.72),(.5,.35,.42),K),ball((-5.0,6.0,.72),(.55,.35,.42),K)],K,.05,6)
    for X in(-4.8,-2.3): cyl((X,5.72,.42),.40,.22,mat('#0a0a0b',.7),(90,0,0)); cyl((X,5.60,.42),.2,.04,chrome(),(90,0,0))
    ball((-1.72,5.85,.85),.15,mat('#fffaf0',.3,0,0,12))
    spot((9,16,9),(0,3,0),5200,50,'#e8eefc',.8); spot((-9,17,10),(-2,3,0),4200,50,'#ffffff',.8); area((0,-9,7),(0,4,2),170,6,'#dfe6f2')
    camera((0,-13,3.4),(0,4,3.05),lens=39.5)
if __name__=='__main__':
    t=sys.argv[1]=='t'
    for n in sys.argv[2:]:
        reset(); globals()[n](); render(os.path.abspath(f'out/{"t_" if t else ""}b_{n}.png'),*((640,360,16) if t else (1600,900,28)),transparent=False)
