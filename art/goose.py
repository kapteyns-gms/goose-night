import sys; sys.path.insert(0,'.'); from lib import *
WHITE='#fffaf2'; OR='#ff9a2e'; INK='#2b2140'
def eye(x,y,z,s,look=(0,0),blink=False,happy=False,tilt=0):
    if blink or happy:
        k=1 if happy else -1
        tube([(x-s*.8,y-.02,z-(.25*s*k)),(x-s*.4,y-.08,z+.35*s*k),(x+s*.4,y-.08,z+.35*s*k),(x+s*.8,y-.02,z-.25*s*k)],s*.17,mat(INK,.4,0)); return
    ball((x,y,z),(s*.86,s*.5,s),mat(INK,.12,0,1)); ball((x-s*.28+look[0],y-s*.42,z+s*.36),(s*.30,s*.14,s*.32),mat('#ffffff',.3,0,0,2)); ball((x+s*.3+look[0],y-s*.42,z-s*.36),(s*.15,s*.09,s*.15),mat('#ffffff',.3,0,0,1.5))
D=.30
def lift(before,d=D):
    for o in bpy.data.objects:
        if o not in before: o.location.z+=d
def goose(kind='quiz',mouth=0,blink=False,up=False):
    # chubby body, short neck and a big head melted into one shape
    blob([ball((0,0,.78),(.80,.70,.80),WHITE),ball((0,.12,1.35),(.42,.38,.8),WHITE),ball((0,0,2.12+D),(.66,.60,.60),WHITE),ball((0,.62,.86),(.28,.42,.28),WHITE,(35,0,0))],WHITE,.035,14)
    n0=set(bpy.data.objects)
    for sx in (-1,1):
        eye(sx*.27,-.53,2.24,.155,blink=blink,happy=up)
        ball((sx*.47,-.42,2.0),(.13,.05,.085),mat('#ff9fb2',.6,.2,0),(0,0,sx*42))
    a=mouth*26
    ball((0,-.72,2.03),(.27,.36,.105),mat(OR,.35),( -6-a*.25,0,0)); ball((0,-.64,2.08),(.20,.22,.12),mat(OR,.35))
    if mouth: 
        ball((0,-.60,1.96),(.20,.25,.10*mouth+.03),mat('#a8273f',.5)); ball((0,-.68,1.915-.05*mouth),(.13,.2,.045),mat('#ff7d92',.4))
    ball((0,-.62,1.95-.115*mouth),(.215,.27,.06),mat('#f07f16',.35),(a,0,0))
    for sx in (-1,1): ball((sx*.07,-.93,2.115),(.022,.03,.018),mat('#b85a08'))
    lift(n0)
    # feet
    for sx in (-1,1):
        for t in (-1,0,1): ball((sx*.34+t*.12,-.52-(.05 if t==0 else 0),.06),(.085,.2,.07),mat(OR,.35),(0,0,-t*24))
        ball((sx*.34,-.36,.08),(.17,.2,.085),mat(OR,.35))
    if kind=='quiz':
        coat=mat('#ff5d7a',.5,.15,.15); 
        torus((0,.06,1.36),.47,.1,coat,(8,0,0))
        # jacket: a slightly larger shell, open at the front
        o=ball((0,.045,.80),(.875,.775,.72),coat,seg=128); bm=o.modifiers.new('b','BOOLEAN'); c=ball((0,-1.0,.82),(.36,.8,1.0),None,seg=96); c.hide_render=True; bm.object=c; bm.solver='EXACT'
        c2=box((0,0,.05),(3,3,.62),None,0); c2.hide_render=True; b2=o.modifiers.new('b2','BOOLEAN'); b2.object=c2; b2.solver='EXACT'
        random.seed(4)
        for i in range(26):
            az=(-1 if i%2 else 1)*(.62+(i//2*.37)%1.0); z=.48+(i*.31)%.74; k=math.sqrt(max(0,1-((z-.8)/.72)**2))
            x=math.sin(az)*.875*k; y=-math.cos(az)*.775*k+.045; ball((x,y,z),.034,mat('#ffe07a',.2,0,.5,.35))
        for sx in (-1,1): ball((sx*.21,-.60,1.33),(.2,.1,.15),mat('#ffd44d',.35),(0,sx*-14,sx*14))
        ball((0,-.67,1.33),(.085,.07,.085),mat('#ffb81f',.35))
        for z in (1.04,.84): ball((0,-.70 if z>.9 else -.725,z),.045,mat('#8a5cf0',.3))
        # small tilted top hat
        n0=set(bpy.data.objects); g=[cyl((.16,.02,2.72),.40,.07,mat('#7a4ff0',.45),(0,14,0),bev=.03),cyl((.235,.02,2.99),.235,.5,mat('#7a4ff0',.45),(0,14,0),r2=.285,bev=.04),cyl((.185,.02,2.80),.253,.13,mat('#ffd44d',.35),(0,14,0),bev=.02)]
        tube([(.40,-.08,2.8),(.52,-.12,3.05),(.62,-.1,3.3),(.80,-.08,3.36)],.05,mat('#ff8fc0',.6),[.7,1.5,1.7,.5]); lift(n0); wing=coat
    else:
        coat=mat('#d9a066',.65,.1,.05); o=ball((0,.045,.80),(.875,.775,.73),coat,seg=128)
        c2=box((0,0,.0),(3,3,.6),None,0); c2.hide_render=True; b2=o.modifiers.new('b2','BOOLEAN'); b2.object=c2; b2.solver='EXACT'
        for sx in (-1,1): ball((sx*.24,-.52,1.32),(.28,.13,.17),mat('#c4874d',.65,.1,.05),(18,sx*30,sx*12))
        for sx in (-1,1):
            for z in (1.0,.74): ball((sx*.16,-.70 if z>.9 else -.72,z),.05,mat('#6b4327',.4))
        torus((0,.045,.70),.80,.055,mat('#8a5a34',.5),s=(1.03,.92,1.2)); box((0,-.73,.70),(.2,.07,.17),mat('#ffd44d',.3,0,.5,0,.3),.03)
        n0=set(bpy.data.objects); hat=mat('#d9a066',.65,.1,.05); cyl((0,.0,2.56),.80,.07,hat,(-6,0,0),bev=.03); blob([ball((0,.03,2.76),(.47,.45,.30),hat),ball((-.13,-.04,2.92),(.25,.3,.14),hat),ball((.13,-.04,2.92),(.25,.3,.14),hat)],hat,.03,6); torus((0,.02,2.64),.465,.055,mat('#7a4ff0',.5),(-6,0,0),(1,.96,1.2)); lift(n0); wing=coat
    # wings: left one waves or rests, right one holds the prop
    if up: tube([(-.66,-.02,1.12),(-.98,-.1,1.32),(-1.14,-.15,1.72)],.17,wing,[1.1,1.15,.95]); ball((-1.18,-.17,1.92),(.17,.13,.22),WHITE,(0,-10,0))
    else: tube([(-.66,-.02,1.14),(-.95,-.14,.92),(-.98,-.34,.62)],.17,wing,[1.1,1.15,.95]); ball((-.96,-.42,.47),(.16,.14,.19),WHITE)
    tube([(.66,-.02,1.14),(1.0,-.16,.98),(1.02,-.52,1.16)],.17,wing,[1.1,1.15,.95]); 
    if kind=='quiz':
        cyl((.93,-.70,1.40),.055,.62,mat('#4b3f73',.35),(8,-14,0)); ball((.84,-.74,1.76),.19,mat('#8a7bd6',.3,0,.6,0,.4)); torus((.86,-.735,1.68),.165,.032,mat('#ffd44d',.25,0,.5),(8,-14,0)); ball((1.0,-.68,1.22),(.18,.16,.17),WHITE)
    else:
        cyl((1.02,-.68,1.2),.055,.5,mat('#7a4ff0',.35),(6,4,0)); torus((1.05,-.70,1.68),.27,.055,mat('#ffd44d',.25,0,.6,0,.3),(90,0,0)); ball((1.05,-.70,1.68),(.26,.03,.26),mat('#bfeaff',.05,0,1,0,0,.0,.45)); ball((1.02,-.68,1.16),(.18,.16,.17),WHITE)
def shot(name,w=640,h=820,s=40,**k):
    reset(); goose(**k); studio(); camera((.75,-9.6,2.5),(.06,0,1.80),lens=76); render(f'//../out/{name}.png' if False else __import__('os').path.abspath(f'out/{name}.png'),w,h,s)
if __name__=='__main__':
    a=sys.argv[1]
    if a=='test': shot('g_test',420,540,24); shot('s_test',420,540,24,kind='spy',mouth=1)
    else:
        for n,k in {'quiz0':{},'quiz1':dict(mouth=1),'quizb':dict(blink=True),'quizu':dict(up=True,mouth=1),'spy0':dict(kind='spy'),'spy1':dict(kind='spy',mouth=1),'spyb':dict(kind='spy',blink=True)}.items(): shot(n,**k)
