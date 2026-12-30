import sys,os; sys.path.insert(0,'.'); from lib import *; from goose import eye,INK
def cloud(x,y,z,s=1,c='#ffffff',e=.25):
    m=mat(c,.9,.3,0,e); random.seed(int(x*31+z*17)); blob([ball((x+dx*s,y,z+dz*s),(r*s,r*s*.8,r*s),m) for dx,dz,r in((0,.12,.5),(-.55,0,.36),(.55,.02,.38),(-.95,-.1,.22),(.98,-.1,.24),(.2,.34,.32),(0,-.12,.4))],m,.06*s,5)
def lolly(x,y,h,r,c1,c2,lean=0):
    tube([(x,y,0),(x+lean*.5,y,h*.5),(x+lean,y,h)],.06,mat('#ffffff',.4)); cyl((x+lean,y-.02,h+r*.7),r,.22,mat(c1,.25,.2,.6),(90,0,0),bev=.1)
    pts=[]; 
    for i in range(40): a=i*.42; q=r*.9*i/40; pts.append((x+lean+math.cos(a)*q,y-.14,h+r*.7+math.sin(a)*q))
    tube(pts,.055,mat(c2,.3,.2,.6))
def shroom(x,y,s,c):
    tube([(x,y,0),(x+.03*s,y,.5*s),(x,y,1.0*s)],.2*s,mat('#fff3e2',.6),[1.15,.85,.9]); o=ball((x,y,1.0*s),(.75*s,.75*s,.52*s),mat(c,.35,.2,.4)); b=o.modifiers.new('b','BOOLEAN'); k=box((x,y,.45*s),(3*s,3*s,1.0*s),None,0); k.hide_render=True; b.object=k; b.solver='EXACT'
    ball((x,y,.95*s),(.68*s,.68*s,.1*s),'#ffe9d6')
    for a,q,r in((-100,.45,.13),(-60,.6,.09),(-135,.62,.1),(-80,.18,.1)): t=math.radians(a); X=math.cos(t)*q*s; Y=math.sin(t)*q*s; ball((x+X,y+Y,(1.0+.52*math.sqrt(max(0,1-(q/.75)**2)))*s),(r*s,r*s,r*.8*s),'#ffffff')
def island(x,y,z,s,house=True):
    blob([ball((x,y,z),(.9*s,.75*s,.2*s),'#8ee08f')],mat('#8ee08f',.8),.05*s,3); blob([ball((x,y,z-.22*s),(.8*s,.65*s,.28*s),'#d9a57a'),ball((x+.1*s,y,z-.55*s),(.45*s,.4*s,.35*s),'#d9a57a'),ball((x+.05*s,y,z-.85*s),(.2*s,.2*s,.28*s),'#d9a57a')],mat('#d9a57a',.8),.05*s,4)
    if house: box((x-.2*s,y-.1*s,z+.42*s),(.5*s,.45*s,.5*s),mat('#fff6ea',.6),.05*s); cyl((x-.2*s,y-.1*s,z+.86*s),.48*s,.5*s,mat('#ff7f9f',.5),r2=.03,bev=.03); ball((x-.2*s,y-.34*s,z+.36*s),(.1*s,.05*s,.17*s),mat('#a88bff'))
    for dx,r in((.42,.24),(.62,.16)): cyl((x+dx*s,y,z+.3*s),.05*s,.3*s,mat('#b77a4e')); ball((x+dx*s,y,z+(.42+r)*s),r*1.2*s,mat('#5fcf9a',.7))
def balloon(x,y,z,s,cs):
    o=ball((x,y,z),(.8*s,.8*s,.9*s),mat(cs[0],.4,.2,.3),seg=48); o.data.materials.append(mat(cs[1],.4,.2,.3))
    for p in o.data.polygons: p.material_index=int((math.atan2(p.center.y,p.center.x)+math.pi)/(2*math.pi)*12)%2
    cyl((x,y,z-.9*s),.18*s,.2*s,mat(cs[0]),r2=.3*s); 
    for sx in(-1,1): tube([(x+sx*.2*s,y-.1*s,z-.95*s),(x+sx*.17*s,y-.1*s,z-1.35*s)],.012*s,'#ffffff')
    box((x,y,z-1.5*s),(.4*s,.35*s,.3*s),mat('#d99a5f',.7),.07*s); torus((x,y,z-1.36*s),.2*s,.04*s,mat('#ffd44d'),s=(1,.9,1))
def flower(x,y,s,c):
    tube([(x,y,0),(x+.02,y,.3*s),(x,y,.5*s)],.02*s,mat('#4fb870')); 
    for i in range(6): a=i*math.pi/3; ball((x+math.cos(a)*.12*s,y-.02,.55*s+math.sin(a)*.12*s),(.085*s,.05*s,.085*s),mat(c,.5))
    ball((x,y-.05,.55*s),.075*s,mat('#ffd44d',.4))
def ribbon_floor(c,z=0): box((0,4,z-.5),(60,40,1),mat(c,.5,.1,.3),0)
def lobby():
    sky([(.18,'#ffe3c9'),(.42,'#ffc6e0'),(.68,'#b9c8ff'),(1,'#7cc4ff')],.95)
    cols=['#ff8f9f','#ffb86b','#ffe07a','#8fe3a0','#7cc9ff','#b79bff']
    for i,c in enumerate(cols): torus((-1.6,16,-1.0),9.2-i*.52,.27,mat(c,.7,.2,0,.25),(90,0,0))
    ball((6.6,14,7.9),1.15,mat('#ffe27a',.6,.2,0,.9)); 
    for i in range(12): a=i*math.pi/6; ball((6.6+math.cos(a)*1.65,14.2,7.9+math.sin(a)*1.65),(.36,.2,.13),mat('#ffc95c',.6,.2,0,.8),(0,-math.degrees(a),0))
    for sx in(-1,1): ball((6.6+sx*.38,12.9,8.05),(.1,.06,.16),mat(INK,.2,0)); ball((6.6+sx*.66,12.98,7.75),(.15,.05,.09),mat('#ff9f8a',.6))
    tube([(6.35,12.88,7.8),(6.5,12.84,7.66),(6.7,12.84,7.66),(6.85,12.88,7.8)],.04,mat(INK,.4))
    for a in((-8.5,12,7.2,1.6),(-3.2,14,8.4,1.2),(2.6,13,7.6,1.5),(9.8,12,6.0,1.4),(-11,13,4.6,1.7),(3.5,15,4.8,1.3)): cloud(*a)
    island(-6.6,7,4.55,1.15); island(1.2,9,5.3,.9,False); balloon(-1.3,7,5.0,.72,('#ff7f9f','#fff3e0')); balloon(9.0,11,7.0,.5,('#a88bff','#ffe07a'))
    for x,y,r,c in((-9,9,5.2,'#9be3a2'),(0,11,6.2,'#86d9a4'),(9,9,5.4,'#9be3a2'),(-4.5,5.5,4.2,'#7ed394'),(5,5.5,4.4,'#74cc92')): ball((x,y,-r*.52),(r*1.25,r*.7,r*.86),mat(c,.85,.1,0),seg=72)
    ball((0,.6,-3.6),(14,3.6,4.35),mat('#8fe08f',.85,.1,0),seg=96)
    lolly(-5.9,2.5,1.5,.62,'#ff8fc0','#ffffff',-.1); lolly(-4.9,3.2,1.0,.42,'#7cc9ff','#ffffff',.08); lolly(6.4,2.6,1.55,.6,'#ffd44d','#ff7f9f',.12); 
    shroom(-7.0,2.2,.9,'#ff6f7d'); shroom(7.4,1.8,.95,'#a88bff'); shroom(5.2,2.6,.55,'#ff9a5c')
    for i,(x,y) in enumerate(((-4.6,-.6),(-4.0,.2),(-3.4,-1.0),(4.3,-.5),(4.9,-1.1),(3.6,-1.1),(-5.3,-1.0),(5.6,-.2),(-2.9,.3),(3.1,.3))): 
        f0=set(bpy.data.objects); flower(x,y,.62,['#ff9cc4','#ffffff','#c9b5ff','#ffb86b'][i%4]); z=-3.6+4.35*math.sqrt(max(0,1-(x/14)**2-((y-.6)/3.6)**2))
        for o in bpy.data.objects:
            if o not in f0: o.location.z+=z-.02
    area((-7,-8,11),(0,3,2),2600,6,'#fff0dc'); area((9,-6,6),(0,3,2),700,6,'#ffd0e6'); area((0,16,14),(0,4,3),900,8)
    camera((0,-13,3.4),(0,4,3.05),lens=39.5)
def quiz():
    world('#ffd9f0',.75); box((0,7,4),(40,.4,20),mat('#ff9fcb',.8,.1,0),0)
    for i in range(-7,8): # soft striped wall
        if i%2: box((i*1.5,6.75,5),(1.5,.12,14),mat('#ffb5d8',.8,.1,0),.05)
    random.seed(5)
    for i in range(-6,7):
        for j in range(5): 
            if (i+j)%2==0: heart3((i*1.5,6.6,1.7+j*1.5),.2,mat('#ffd9ec',.6),.25) if j%2 else poly(star(.22,.11),.06,mat('#ffe9a8',.5,0,.2,.15),(i*1.5,6.6,1.7+j*1.5))
    box((0,3,-.5),(40,20,1),mat('#a78bff',.18,.05,.8),0)
    for i in range(-9,10):
        for j in range(5):
            if (i+j)%2: box((i*1.3,-3.4+j*1.7,.004),(1.28,1.68,.02),mat('#bda6ff',.18,.05,.8),0)
    # round stage under the host
    for r,z,c in((2.35,.14,'#ff7f9f'),(2.0,.40,'#ffd44d'),(1.68,.64,'#fff3e0')): cyl((-3.95,1.0,z),r,.27,mat(c,.3,.1,.6),bev=.08,v=96)
    for i in range(26): a=i/26*2*math.pi; ball((-3.95+math.cos(a)*2.37,1.0+math.sin(a)*2.37,.15),.075,mat('#fff6c8',.3,0,0,2.2))
    C=mat('#ff5f86',.65,.2,.05); C2=mat('#ff7a9c',.65,.2,.05)
    for sx in(-1,1):
        for i in range(7): x=sx*(7.4-i*.36); w=.27-.012*i; tube([(x,3.4-(i%2)*.18,8),(x,3.4-(i%2)*.18,4.4),(x+sx*(.10*i),3.3-(i%2)*.18,2.7),(x+sx*(.02*i),3.3-(i%2)*.18,0)],w,C if i%2 else C2)
        torus((sx*6.6,3.15,2.75),1.0,.11,mat('#ffd44d',.3,0,.5),(0,0,0),(1,.42,1.2)); ball((sx*5.75,2.85,2.6),.17,mat('#ffd44d',.3,0,.5)); 
    for i in range(9):
        o=ball((-6.9+i*1.72,2.9,6.72),(1.0,.34,.92),C if i%2 else C2); torus((-6.9+i*1.72,2.72,6.72),.93,.05,mat('#ffd44d',.3,0,.5),(90,0,0),(1.02,.94,1))
    for i in range(16): ball((-6.6+i*.88,2.4,6.62),.13,mat('#fff3b8',.3,0,0,3.2))
    for x,y,z,r,c in((6.1,1.6,.55,.55,'#7ce0d3'),(5.2,.9,.3,.3,'#ffd44d'),(6.7,.5,.32,.32,'#ff8fb8')): ball((x,y,z),r,mat(c,.12,.1,1))
    random.seed(8)
    for i in range(70): box((random.uniform(-7,7),random.uniform(-3.2,3),.03),(.13,.07,.015),mat(random.choice(['#ff6f8f','#ffd44d','#7ce0d3','#ffffff','#7cc9ff']),.5),0,(random.uniform(-15,15),random.uniform(-15,15),random.uniform(0,180)))
    area((-6,-8,10),(-2,2,2),1500,5,'#fff0dc'); area((7,-7,7),(1,3,2),700,5,'#e2d5ff'); area((-4,-1,8.5),(-3.95,1,.5),260,1.2,'#fff6d8')
    camera((0,-13,3.3),(0,4,2.75),lens=39.5)
def spy():
    sky([(.2,'#ff9fc0'),(.42,'#b07be0'),(.7,'#6f6be0'),(1,'#474dc0')],.95)
    ball((.3,20,9.1),1.7,mat('#fff0c0',.7,.2,0,1.0)); 
    for sx in(-1,1): tube([(.3+sx*.65-.22,18.4,9.4),(.3+sx*.65-.1,18.36,9.28),(.3+sx*.65+.1,18.36,9.28),(.3+sx*.65+.22,18.4,9.4)],.05,mat(INK,.4)); ball((.3+sx*1.05,18.6,8.95),(.24,.06,.14),mat('#ffb0a0',.6))
    tube([(.05,18.34,8.98),(.2,18.3,8.84),(.4,18.3,8.84),(.55,18.34,8.98)],.05,mat(INK,.4))
    random.seed(3)
    for i in range(34): poly(star(.13,.06),.03,mat('#fff3b8',.5,0,0,2.5),(random.uniform(-13,13),19,random.uniform(5.8,12.6)),(90,random.uniform(0,60),0))
    for a in((-8,16,9.3,1.4),(7.5,16,8.6,1.6),(-3.2,17,7.0,1.2)): cloud(*a,c='#c9b3ff',e=.12)
    pal=['#7f6be0','#ff8fb8','#5fa8ff','#ffb06b','#6fd6c4','#a88bff','#ff7f9f']; roof=['#ff7f9f','#5b57c9','#ffd44d','#7f6be0','#ff8f6b']
    def house(x,y,w,h,i):
        box((x,y,h/2),(w,1.4,h),mat(pal[i%7],.7,.1,.05),.14); k=i%3
        if k==0: cyl((x,y,h+.45),w*.74,.95,mat(roof[i%5],.6),(0,0,45),r2=.04,bev=.05,v=4)
        elif k==1: ball((x,y,h),(w*.5,.68,.6),mat(roof[i%5],.5))
        else: box((x,y,h+.06),(w+.2,1.6,.22),mat(roof[i%5],.6),.08); cyl((x+w*.2,y,h+.4),.12,.6,mat('#fff3e0'))
        n=max(1,int(w/.62)); 
        for a in range(n):
            for b in range(int((h-.5)/.85)):
                lit=(a*3+b*5+i)%4!=0; X=x-(n-1)*.31+a*.62; Z=.95+b*.85; box((X,y-.70,Z),(.34,.08,.46),mat('#fff3e0',.6),.05); box((X,y-.735,Z),(.25,.05,.37),mat('#ffd76b' if lit else '#4a4596',.5,0,0,1.4 if lit else 0),.03)
    for i,x in enumerate((-10.5,-8.4,-6.2,-4.1,-1.9,.4,2.6,4.7,6.9,9.1,11)): house(x,9.5,1.9,[3.4,4.6,3.0,4.1,3.3,4.4,3.1,4.8,3.6,4.2,3.2][i],i)
    for i,x in enumerate((-8.2,-6.3,6.4,8.4)): house(x,5.4,1.75,[2.6,2.0,2.1,2.8][i],i+3)
    box((0,3,-.5),(50,22,1),mat('#6a5fc4',.35,.1,.5),0); random.seed(2)
    for j in range(9):
        for i in range(-10,11): 
            if j<7: box((i*.9+(j%2)*.45,-3.6+j*.95,.01),(.84,.88,.07),mat(['#7a70d6','#8379df','#7268cd'][(i*7+j*3)%3],.35,.1,.5),.09)
    # street lamp beside the talking player
    L=mat('#3d3786',.35,0,.5); tube([(-7.1,1.6,0),(-7.1,1.6,2.4),(-7.0,1.6,4.6),(-6.2,1.6,5.05),(-5.6,1.6,4.8)],.075,L); cyl((-7.1,1.6,.18),.28,.36,L,r2=.14); cyl((-5.6,1.6,4.62),.42,.3,L,r2=.12); ball((-5.6,1.6,4.42),.25,mat('#fff0b0',.3,0,0,6)); point((-5.6,1.5,4.0),160,'#ffdf9a',.3)
    tube([(7.0,1.8,0),(7.0,1.8,1.2),(7.0,1.8,2.3)],.07,L); ball((7.0,1.8,2.55),.3,mat('#fff0b0',.3,0,0,5)); point((7,1.6,2.4),90,'#ffdf9a',.3)
    # mailbox and a cat on it
    box((6.0,1.4,.55),(.62,.55,.95),mat('#ff6f7d',.4),.12); cyl((6.0,1.4,1.02),.31,.55,mat('#ff6f7d',.4),(90,0,0),bev=.05); box((6.0,1.10,.85),(.36,.05,.06),mat(INK,.4),.02)
    B=mat('#3a3270',.6); ball((6.0,1.4,1.62),(.24,.2,.3),B); ball((6.0,1.34,2.0),(.25,.22,.21),B)
    for sx in(-1,1): cyl((6.0+sx*.15,1.36,2.2),.09,.2,B,(0,sx*14,0),r2=.02,bev=0); ball((6.0+sx*.09,1.14,2.03),(.05,.03,.065),mat('#ffe07a',.3,0,0,1.5))
    area((-6,-9,10),(0,3,2),900,6,'#cfc6ff'); area((8,-6,6),(0,3,2),450,6,'#ffb3d9'); area((0,14,9),(0,6,3),500,8,'#fff0c0')
    camera((0,-13,3.4),(0,4,3.05),lens=39.5)
if __name__=='__main__':
    t=sys.argv[1]=='t'
    for n in sys.argv[2:]:
        reset(); globals()[n](); render(os.path.abspath(f'out/b_{n}.png'),*((800,450,14) if t else (1600,900,18)),transparent=False)
