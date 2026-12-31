import sys,os; sys.path.insert(0,'.'); from lib2 import *
KEY='fox cat lion frog pig owl croc bear'.split()
def torso(m,sh=.78,neck=None):
    o=blob([ball((0,.05,.42),(sh,.42,.48),m),ball((-sh*.72,.05,.50),(.27,.30,.27),m),ball((sh*.72,.05,.50),(.27,.30,.27),m),cyl((0,.05,.92),.25,.55,m,bev=0)],m,.03,8)
    c=box((0,0,-.42),(4,4,1.0),None,0); c.hide_render=True; b=o.modifiers.new('b','BOOLEAN'); b.object=c; b.solver='EXACT'; cyl((0,.05,.085),sh*.93,.05,gold(),bev=.015).scale=(1,.55,1); TORSO[0]=o; return o
def vee(c,w=.17,z=.24): patch([(-w,.90),(w,.90),(.02,z),(-.02,z)],c,.008,.01)
def lapels(c,w=.15,z=.20,shirt='#efe3cb',notch=True):
    vee(shirt,.17,z)
    for s in(-1,1):
        S=lambda P:[(s*x,q) for x,q in P]
        patch(S([(.10,.96),(.20,.90),(.17+w,.70),(.15+w*.62,.66),(.17+w*.85,.61),(.02,z-.03),(.0,z+.03)] if notch else [(.10,.96),(.20,.90),(.17+w*.8,.62),(.02,z-.03),(.0,z+.03)]),mat(c,.4,0,.3) if isinstance(c,str) else c,.02,.03)
    for s in(-1,1): patch([(s*.03,.90),(s*.20,.95),(s*.17,.76)],shirt,.024,.02)
def collar(c,shirt,z=.40):
    vee(shirt,.16,z)
    for s in(-1,1): patch([(s*.0+s*.10,.95),(s*.22,.92),(s*.30,.72),(s*.13,.66)],c,.022,.025)
    strip(0,z,0,.10,.05,c,.01,.012)
    for z_ in(.32,.2): pass
def tie(c):
    m=mat(c,.4,.05,.3); patch([(-.05,.88),(.05,.88),(.032,.79),(-.032,.79)],m,.04,.05,3); patch([(-.03,.79),(.03,.79),(.075,.34),(0,.26),(-.075,.34)],m,.03,.025)
def cuts(z,c,cream=None): pass
def smirk(m,y,z,w=.13,x=0,teeth=True):
    I=mat('#1a0f12',.5,0,0)
    if m=='happy':
        # a crooked grin
        W=w*1.45; up=lambda t:-.012+.16*W*t+.34*W*t*t; lo=lambda t:up(t)-W*.62*(1-t*t)**.7
        T=[-1+i/9 for i in range(19)]
        def cres(k,dz,y_,c,d):
            pts=[(x+W*k*t,z+up(t)*k+dz) for t in T]+[(x+W*k*t,z+(up(t)*(1-dz*0)+(lo(t)-up(t))*(1 if d else .55))*k+dz) for t in T[::-1][1:-1]]; poly(pts,.03,c,(0,y_,0),bev=.006)
        cres(1.08,.006,y+.02,mat('#1f0c10',.5),1)
        if teeth: cres(.95,-.004,y+.004,mat('#f4ead6',.25,.05,.6),0)
    elif m=='sad': tube([(x-w,y+.02,z-.06),(x-w*.4,y-.01,z+.012),(x+w*.4,y-.01,z+.012),(x+w,y+.02,z-.075)],.017,I)
    else: tube([(x-w,y+.02,z-.012),(x-w*.2,y-.01,z-.025),(x+w*.6,y-.01,z-.005),(x+w*1.15,y+.03,z+.055)],.017,I)
def brows(m,x,y,z,c,w=.11,r_=.026):
    for s in(-1,1):
        q={'calm':(.02,.06) if s>0 else (.0,-.012),'happy':(.055,.035),'sad':(.075,-.05)}[m]
        tube([(s*(x-w),y-.02,z+q[0]),(s*x,y-.04,z+.03+(q[0]+q[1])*.5),(s*(x+w),y+.03,z+q[1])],r_,mat(c,.7,0,0),[.8,1.2,.6])
def eyes(m,x,y,z,r,iris,skin):
    d={'calm':46,'happy':28,'sad':58}[m]
    for s in(-1,1): eyeball(s*x,y,z,r,iris,skin,d,{'calm':0,'happy':-8*s,'sad':14*s}[m],(.05,-.10 if m=='sad' else 0),low={'calm':14,'happy':30,'sad':6}[m])
def ear(s,x,z,c,inn,h=.42,r=.2,lean=16):
    blob([cyl((s*x,.04,z),r,h,M(c),(0,s*lean,0),r2=.03,bev=0)],M(c),.02,3); cyl((s*x,-.07,z-.02),r*.62,h*.78,M(inn),(9,s*lean,0),r2=.015,bev=0)
def shades(x,y,z,r,col,frame,a=.35):
    for s in(-1,1): torus((s*x,y,z),r,.016,frame,(86,0,s*8),(1,.86,1)); ball((s*x,y,z),(r,.014,r*.86),mat(col,.03,0,1,0,0,0,a)); tube([(s*(x+r*.95),y+.03,z+.04),(s*(x+r*1.35),y+.32,z+.06)],.013,frame)
    tube([(-x+r*.95,y-.02,z+.03),(0,y-.05,z+.05),(x-r*.95,y-.02,z+.03)],.015,frame)
def pet(i,m):
    k=KEY[i]; hz={'frog':1.30,'croc':1.33,'fox':1.40}.get(k,1.42)
    if k=='fox':
        F=fur('#c4541d'); C=fur('#f0e2cf'); D=fur('#2a1712'); T=mat('#15151a',.9,0,0); torso(T); 
        for z in(.90,.98): torus((0,.03,z),.265,.06,T,s=(1,1,.8))
        blob([ball((0,.05,hz),(.45,.42,.42),F),ball((0,-.24,hz-.10),(.27,.34,.22),F),ball((0,-.52,hz-.13),(.12,.22,.10),F)],F,.022,6)
        for s in(-1,1): blob([ball((s*.27,-.14,hz-.17),(.22,.25,.20),C),ball((s*.42,.02,hz-.20),(.12,.17,.2),C,(0,s*30,0))],C,.022,4); ear(s,.29,hz+.46,F,D,.50,.21)
        ball((0,-.42,hz-.20),(.12,.26,.07),C); ball((0,-.74,hz-.09),(.06,.05,.045),mat('#120c0c',.12,0,1))
        eyes(m,.185,-.32,hz+.09,.095,'#c98a1e',fur('#a84416')); brows(m,.19,-.40,hz+.24,'#5a2410'); smirk(m,-.60,hz-.235,.10); shades(.19,-.47,hz+.07,.145,'#e8a040',gold(),.12)
        tube([(-.25,-.30,.76),(-.12,-.42,.58),(.12,-.42,.58),(.25,-.30,.76)],.018,gold()); torus((0,-.445,.52),.05,.015,gold(),(90,0,0))
    if k=='cat':
        F=fur('#26262e'); L=mat('#17171c',.3,0,.6); torso(L); lapels(mat('#24242c',.28,0,.7),.17,shirt='#efe9df')
        for s in(-1,1): 
            pass
        blob([ball((0,.03,hz),(.46,.42,.40),F),ball((0,-.28,hz-.11),(.22,.18,.15),F)],F,.022,6)
        for s in(-1,1): ear(s,.30,hz+.42,F,'#7a4a55',.38,.20,18)
        ball((0,-.46,hz-.06),(.045,.035,.03),mat('#8f4a55',.3)); 
        for s in(-1,1):
            eyeball(s*.19,-.30,hz+.07,.12,'#d9c52a',F,{'calm':42,'happy':30,'sad':56}[m],s*(12 if m!='sad' else -8),(.05,0),low=20); ball((s*.19+.0,-.43,hz+.07),(.014,.02,.055),mat('#050507',.1,0,1))
            for d in(0,1): tube([(s*.16,-.44,hz-.12-d*.04),(s*.40,-.44,hz-.10-d*.08),(s*.62,-.34,hz-.13-d*.10)],.006,mat('#e8e4dc',.4))
        smirk(m,-.45,hz-.185,.09); torus((.40,-.04,hz+.36),.055,.012,gold(),(80,20,0)); brows(m,.19,-.42,hz+.21,'#0e0e12')
    if k=='lion':
        F=fur('#c98f45'); H=fur('#6d2f14'); S=mat('#f2e8d6',.55); torso(S); collar(S,fur('#b57b38'),.26); 
        for r in(.0,.09): tube([(-.24,-.27,.86-r),(-.12,-.44,.64-r*1.4),(.12,-.44,.64-r*1.4),(.24,-.27,.86-r)],.024,gold())
        random.seed(2); P=[]
        for j in range(16): a=j/16*2*math.pi; P.append(ball((math.cos(a)*.50,.14,hz+.02+math.sin(a)*.50),(.22,.26,.20),H))
        P+= [ball((0,.22,hz),(.56,.38,.58),H),ball((-.12,-.14,hz+.50),(.34,.26,.20),H,(0,-14,0)),ball((.2,-.1,hz+.50),(.28,.24,.17),H,(0,20,0)),ball((-.40,.06,hz-.45),(.2,.22,.30),H),ball((.40,.06,hz-.45),(.2,.22,.30),H)]; blob(P,H,.03,5)
        blob([ball((0,-.02,hz),(.40,.40,.40),F),ball((0,-.36,hz-.06),(.17,.24,.18),F)],F,.022,5)
        for s in(-1,1): ball((s*.10,-.52,hz-.13),(.13,.12,.10),fur('#ecd2a4'))
        ball((0,-.62,hz-.02),(.085,.05,.05),mat('#4a1f18',.25,0,.6)); ball((0,-.44,hz-.27),(.13,.13,.09),fur('#6d2f14'))
        eyes(m,.17,-.33,hz+.12,.09,'#8a5a18',fur('#a87434')); brows(m,.18,-.42,hz+.245,'#4a1e0c'); smirk(m,-.62,hz-.19,.10)
    if k=='frog':
        F=mat('#5b8a35',.3,.1,.7); V=mat('#c9d6a0',.35,.1,.5); H=mat('#c9ccd2',.95,0,0); torso(H); blob([torus((0,.10,.90),.34,.12,H,(12,0,0),(1.15,1,1))],H,.03,3)
        for s in(-1,1): tube([(s*.12,-.33,.80),(s*.13,-.42,.62),(s*.12,-.44,.44)],.016,mat('#e8622a',.6))
        blob([ball((0,.0,hz-.05),(.52,.44,.32),F),ball((0,-.12,hz-.14),(.50,.42,.22),F),ball((-.27,-.12,hz+.22),(.17,.17,.17),F),ball((.27,-.12,hz+.22),(.17,.17,.17),F)],F,.024,6); ball((0,-.13,hz-.24),(.44,.38,.15),V)
        eyes(m,.27,-.20,hz+.24,.145,'#d98a1e',mat('#48702a',.3,.1,.7)); 
        for s in(-1,1): ball((s*.06,-.555,hz-.03),(.012,.02,.012),mat('#23380f'))
        w=.30; I=mat('#23380f',.5)
        if m=='happy': smirk(m,-.52,hz-.16,.24)
        elif m=='sad': tube([(-w,-.40,hz-.22),(-.12,-.56,hz-.14),(.12,-.56,hz-.14),(w,-.40,hz-.22)],.016,I)
        else: tube([(-w,-.42,hz-.15),(-.12,-.56,hz-.16),(.12,-.56,hz-.15),(w,-.42,hz-.07)],.016,I)
        B=mat('#b3281e',.85,0,0); blob([cyl((0,.10,hz+.52),.33,.28,B,(6,0,0),r2=.28,bev=.05)],B,.025,4); cyl((0,.08,hz+.37),.50,.15,B,(6,0,0),r2=.33,bev=.02)
    if k=='pig':
        F=mat('#d98d80',.45,.2,.3); N=mat('#1f2433',.8,0,0); torso(N,.84); lapels('#262c3e',.13); tie('#8c1220')
        for j in range(-6,7):
            if j: strip(j*.115,.70 if abs(j)>2 else .16+abs(j)*.03,j*.12,.10,.007,mat('#aab2cc',.6),.004,.004)
        blob([ball((0,.02,hz),(.50,.44,.44),F),ball((0,-.06,hz-.26),(.46,.38,.26),F),ball((0,-.04,hz-.42),(.36,.30,.16),F)],F,.024,6)
        for s in(-1,1): blob([ball((s*.36,-.02,hz+.40),(.15,.07,.17),F,(0,s*28,0)),ball((s*.42,-.14,hz+.36),(.10,.10,.08),F)],mat('#b96a60',.5,.2,.2),.02,4)
        cyl((0,-.47,hz-.07),.155,.20,mat('#e6a496',.4,.2,.4),(90,0,0),bev=.05).scale=(1.15,.85,1)
        for s in(-1,1): ball((s*.06,-.572,hz-.065),(.03,.015,.045),mat('#7a352f'))
        eyes(m,.20,-.36,hz+.12,.082,'#4a6a8a',mat('#b96a60',.5,.2,.2)); brows(m,.20,-.43,hz+.23,'#5a2a20',.10,.03); smirk(m,-.44,hz-.275,.13)
        if m=='happy': box((.06,-.50,hz-.245),(.05,.03,.04),gold(),.01)
        H=mat('#1f2433',.75,0,0); cyl((0,.04,hz+.42),.60,.04,H,(-7,4,0),bev=.015); blob([ball((0,.06,hz+.55),(.36,.38,.2),H,(0,4,0)),ball((-.1,.02,hz+.68),(.17,.27,.10),H),ball((.1,.02,hz+.68),(.17,.27,.10),H)],H,.022,5); torus((0,.05,hz+.47),.365,.04,mat('#8c1220',.5),(-7,4,0),(1,1.03,1.2))
    if k=='owl':
        F=fur('#7a5c43'); T=mat('#1f5f5c',.8,0,0); torso(T); lapels('#17494a',.14,shirt='#d9b13f',notch=False)
        blob([ball((0,.03,hz),(.46,.40,.46),F),cyl((-.31,-.06,hz+.44),.13,.34,F,(0,-34,0),r2=.02,bev=0),cyl((.31,-.06,hz+.44),.13,.34,F,(0,34,0),r2=.02,bev=0)],F,.024,4)
        for s in(-1,1): ball((s*.19,-.22,hz+.06),(.235,.20,.25),fur('#d9c3a0'))
        eyes(m,.185,-.36,hz+.08,.135,'#e8871e',fur('#5c4330')); brows(m,.19,-.47,hz+.27,'#3a281a',.15,.035)
        blob([ball((0,-.46,hz-.05),(.07,.08,.06),'#d9a02a'),ball((0,-.52,hz-.13),(.035,.05,.08),'#d9a02a')],mat('#d9a02a',.3,0,.5),.012,3)
        if m=='sad': pass
        K=mat('#1a1a1f',.35,0,.5); tube([(-.50,.04,hz+.05),(-.44,.04,hz+.42),(0,.04,hz+.62),(.44,.04,hz+.42),(.50,.04,hz+.05)],.04,K)
        for s in(-1,1): cyl((s*.50,.0,hz+.02),.19,.14,K,(0,90,0),bev=.04); torus((s*.585,.0,hz+.02),.12,.022,mat('#e8622a',.3,0,0,.6),(0,90,0))
    if k=='croc':
        F=mat('#3f6b4a',.38,.05,.5); V=mat('#c4c58f',.45,.05,.2); torso(mat('#b8371f',.8,0,0)); collar(mat('#c9452a',.8,0,0),V,.42)
        random.seed(11); pal=['#f4e2b4','#f2b233','#1f8a84']
        for j,(x,z) in enumerate(((-.62,.50),(-.40,.32),(-.36,.62),(-.16,.24),(.14,.30),(.36,.55),(.42,.26),(.62,.46),(-.62,.24),(.66,.2))):
            t=random.uniform(0,72); R=.085
            patch([((x+math.sin(math.radians(t+k*12))*R*(.62+.38*math.cos(math.radians(k*12*5)))),z+math.cos(math.radians(t+k*12))*R*(.62+.38*math.cos(math.radians(k*12*5)))) for k in range(30)],pal[j%3],.006,.008,1)
            patch([(x+math.sin(k*.785)*.02,z+math.cos(k*.785)*.02) for k in range(8)],'#7a1420' if j%3 else '#e8622a',.012,.01,1)
        O=set(bpy.data.objects); blob([ball((0,.08,hz),(.40,.42,.34),F),ball((0,-.34,hz-.08),(.26,.42,.13),F),ball((0,-.70,hz-.07),(.20,.17,.11),F),ball((-.21,-.10,hz+.24),(.14,.17,.13),F),ball((.21,-.10,hz+.24),(.14,.17,.13),F)],F,.022,5)
        op=.05 if m=='happy' else 0; blob([ball((0,-.30,hz-.21-op*.7),(.25,.44,.08),V),ball((0,-.62,hz-.21-op*1.3),(.18,.20,.065),V)],V,.02,4)
        if op: ball((0,-.42,hz-.18),(.21,.38,.06),mat('#5d1220'))
        for s in(-1,1):
            ball((s*.08,-.82,hz+.01),(.045,.04,.035),F); 
            for j in range(6): cyl((s*(.235-.012*j),-.26-j*.10,hz-.175-(op*.2)),.022,.07,mat('#f7efdf',.3,0,.4),(180,0,0),r2=.003,bev=0)
        eyes(m,.21,-.20,hz+.27,.10,'#d9b82a',mat('#30553a',.4,0,.4)); shades(.20,-.33,hz+.25,.145,'#1a1a1f',gold(),.55 if m!='sad' else .3)
        for j in range(4): cyl((0,.10+j*.12,hz+.35-j*.05),.05,.12,F,(-20,0,0),r2=.005,bev=0)
        bigger(O,1.22,hz-.22)
    if k=='bear':
        F=fur('#5d3b26'); R=mat('#8c2a1a',.9,0,0); torso(R,.86); K='#1c1210'; vee('#d9d2c4',.17,.36)
        for z in(.16,.30,.44,.58): strip(-.78,z,-.0,z,.035,K); strip(.0,z,.78,z,.035,K)
        for x in(-.62,-.45,-.28,.28,.45,.62): strip(x,.72,x,.09,.035,K,.008)
        collar(R,'#d9d2c4',.40)
        blob([ball((0,.02,hz),(.50,.45,.45),F),ball((0,-.10,hz-.22),(.42,.38,.26),F)],F,.024,6); blob([ball((0,-.40,hz-.13),(.20,.20,.15),'#a37a54'),ball((0,-.32,hz-.22),(.22,.2,.13),'#a37a54')],fur('#a37a54'),.02,4)
        ball((0,-.60,hz-.05),(.085,.05,.055),mat('#120c0c',.12,0,1)); eyes(m,.19,-.38,hz+.08,.08,'#6b4a1e',fur('#472b1a')); brows(m,.20,-.45,hz+.20,'#24140c',.12,.035); smirk(m,-.575,hz-.19,.10)
        for s in(-1,1): ball((s*.44,.02,hz+.30),(.13,.09,.14),F)
        B=mat('#d9962a',.95,0,0); o=blob([ball((0,.08,hz+.34),(.47,.45,.36),B)],B,.03,2); c=box((0,0,hz-.27),(3,3,1),None,0); c.hide_render=True; b=o.modifiers.new('b','BOOLEAN'); b.object=c; b.solver='EXACT'; blob([torus((0,.07,hz+.27),.45,.075,B,(-6,0,0),(1,.96,1.2))],B,.025,2)
        # plaster on the brow
        box((-.30,-.42,hz+.02),(.17,.02,.055),mat('#e3bd94',.7),.01,(0,28,-34))
def bigger(old,k,z):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=(0,0,z); bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
    e.scale=(k,k,k)
def shot(i,m,w=320,s=36):
    reset(); pet(i,m); night(.62); camera((-1.7,-8,1.75),(0,0,1.08),lens=122); render(os.path.abspath(f'out/{KEY[i]}_{m}.png'),w,w,s)
if __name__=='__main__':
    for a in sys.argv[2:]:
        i,m=a.split(':'); shot(int(i),m,*((300,14) if sys.argv[1]=='t' else (360,40)))
