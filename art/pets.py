import sys,os; sys.path.insert(0,'.'); from lib import *; from goose import eye,INK
COL=['#ff8a55','#69b4ff','#ffc53d','#6dd883','#ff9cc4','#a88bff','#45d0c8','#cf9364']
KEY='fox cat lion frog pig owl dino bear'.split()
def cone_ear(sx,x,z,c,inner,s=1,lean=18):
    blob([cyl((sx*x,.02,z),.34*s,.54*s,c,(0,sx*lean,0),r2=.09,bev=0),ball((sx*(x+.09*s),.02,z+.24*s),.12*s,c)],c,.03,6); 
    cyl((sx*(x-.005),-.13*s,z-.03),.21*s,.40*s,inner,(14,sx*lean,0),r2=.03,bev=0)
def mouth(m,y,z,w=.12):
    if m=='happy':
        blob([ball((0,y,z-.03),(w*1.15,.09,w*.62),'#8f2340'),ball((0,y,z-.10),(w*.75,.09,w*.55),'#8f2340')],mat('#8f2340',.5),.015,3); ball((0,y-.045,z-.135),(w*.6,.07,w*.32),mat('#ff7d92',.4))
    elif m=='sad': tube([(-w,y,z-.1),(-w*.5,y-.02,z-.01),(w*.5,y-.02,z-.01),(w,y,z-.1)],.022,mat(INK,.4,0))
    else: tube([(-w,y,z),(-w*.5,y-.02,z-.08),(w*.5,y-.02,z-.08),(w,y,z)],.022,mat(INK,.4,0))
def eyes(m,x,y,z,s,lid):
    for sx in (-1,1):
        eye(sx*x,y,z,s,happy=(m=='happy'))
        if m=='sad': tube([(sx*(x-s*.8),y-.05,z+s*1.75),(sx*x,y-.05,z+s*1.6),(sx*(x+s*.9),y-.03,z+s*1.15)],.025,mat(INK,.4,0))
    if m=='sad': ball((x+s*.5,y-.1,z-s*1.5),(.055,.04,.085),mat('#8fdcff',.05,0,1,.25))
def pet(i,m):
    c=COL[i]; k=KEY[i]; cream='#fff1de'; blush=mat('#ff8fa6',.6,.2,0)
    hz=1.32
    ball((0,.05,.38),(.50,.44,.52),c); ball((0,-.13,.36),(.34,.32,.40),cream if k not in('owl','dino','frog') else {'owl':'#d9ccff','dino':'#c4f5ec','frog':'#dcf9c8'}[k])
    for sx in (-1,1): ball((sx*.50,-.12,.50),(.13,.13,.24),c,(0,sx*-32 if m!='happy' else sx*-140,0) if m!='happy' else (0,sx*40,0))
    if m=='happy':
        for sx in (-1,1): ball((sx*.60,-.12,.74),(.12,.12,.22),c,(0,sx*42,0))
    head=ball((0,0,hz),(.74,.64,.62),c,seg=64)
    for sx in (-1,1): ball((sx*.50,-.45,hz-.17),(.115,.05,.075),blush,(0,0,sx*42))
    ey=.60; ez=hz+.06
    if k=='fox':
        for sx in(-1,1): cone_ear(sx,.45,hz+.62,c,'#ffd9c4',1.05)
        for sx in(-1,1): ball((sx*.27,-.36,hz-.24),(.36,.31,.27),cream)
        ball((0,-.60,hz-.13),(.15,.17,.11),cream); ball((0,-.76,hz-.08),(.075,.06,.055),mat(INK,.15,0,1)); eyes(m,.30,-ey+.03,ez+.04,.115,c); mouth(m,-.70,hz-.24,.10)
    if k=='cat':
        for sx in(-1,1): cone_ear(sx,.44,hz+.60,c,'#ffc2dc',1,20)
        for x in(-.16,0,.16): ball((x,-.36+abs(x)*.2,hz+.53),(.045,.15,.03),mat('#3f86e0'),(52,0,0))
        eyes(m,.29,-ey,ez,.135,c)
        for sx in(-1,1): ball((sx*.09,-.62,hz-.18),(.13,.09,.10),cream)
        ball((0,-.71,hz-.12),(.055,.04,.04),mat('#ff7fa8',.3)); mouth(m,-.68,hz-.26,.10)
        for sx in(-1,1):
            for d in(0,1): tube([(sx*.42,-.52,hz-.18-d*.09),(sx*.64,-.5,hz-.15-d*.12),(sx*.86,-.42,hz-.13-d*.15)],.012,mat('#ffffff',.4))
    if k=='lion':
        for j in range(14): a=j/14*2*math.pi; ball((math.cos(a)*.70,.10,hz+math.sin(a)*.62),(.25,.24,.25),'#ff8f3d' if j%2 else '#ffa552')
        for sx in(-1,1): ball((sx*.52,-.10,hz+.56),(.18,.12,.18),c); ball((sx*.52,-.20,hz+.56),(.10,.06,.10),'#ffe0a3')
        eyes(m,.29,-ey,ez,.12,c)
        for sx in(-1,1): ball((sx*.10,-.60,hz-.18),(.16,.12,.12),cream)
        ball((0,-.73,hz-.10),(.085,.06,.055),mat('#8a4530',.25)); mouth(m,-.71,hz-.27,.11)
    if k=='frog':
        for sx in(-1,1): ball((sx*.36,-.08,hz+.52),(.27,.26,.27),c)
        for sx in(-1,1): ball((sx*.36,-.24,hz+.55),(.19,.14,.19),'#ffffff')
        eyes(m,.36,-.36,hz+.55,.115,c); ball((0,-.18,hz-.24),(.60,.47,.32),'#dcf9c8')
        for sx in(-1,1): ball((sx*.07,-.655,hz+.10),(.02,.02,.025),mat('#3a9a55'))
        mouth(m,-.655,hz-.12,.24)
    if k=='pig':
        for sx in(-1,1): blob([ball((sx*.46,-.05,hz+.55),(.17,.09,.22),c,(0,sx*25,0)),ball((sx*.56,-.17,hz+.55),(.13,.12,.10),c,(20,sx*30,0))],mat('#ff7fb0'),.025,6)
        eyes(m,.31,-ey+.02,ez+.03,.115,c); cyl((0,-.66,hz-.12),.21,.20,mat('#ffb9d6'),(90,0,0),bev=.07)
        for sx in(-1,1): ball((sx*.075,-.765,hz-.11),(.038,.025,.058),mat('#d9568a'))
        mouth(m,-.60,hz-.37,.09)
    if k=='owl':
        for sx in(-1,1): cone_ear(sx,.47,hz+.52,c,c,.75,30)
        for sx in(-1,1): ball((sx*.27,-.40,hz+.06),(.33,.26,.33),'#efe6ff')
        eyes(m,.27,-.635,ez,.16,c)
        blob([ball((0,-.68,hz-.12),(.10,.10,.07),'#ffb52e'),ball((0,-.72,hz-.20),(.05,.06,.08),'#ffb52e')],mat('#ffb52e',.3),.015,4)
        if m=='happy': ball((0,-.63,hz-.31),(.08,.06,.05),mat('#8f2340',.5))
    if k=='dino':
        for j,(y,z,s) in enumerate([(-.28,.62,.13),(0,.70,.18),(.30,.62,.18)]): cyl((0,y,hz+z),s,s*2,mat('#ffd44d'),(j*-25+25,0,0),r2=.03,bev=.02)
        for sx in(-1,1): ball((sx*.60,-.12,hz+.38),(.10,.10,.10),'#ffd44d')
        ball((0,-.42,hz-.20),(.46,.36,.27),'#a6efe4'); eyes(m,.33,-ey+.05,ez+.10,.13,c)
        for sx in(-1,1): ball((sx*.11,-.765,hz-.10),(.028,.02,.028),mat('#1f9a92'))
        mouth(m,-.765,hz-.22,.17)
        if m!='sad':
            for sx in(-1,1): cyl((sx*.11,-.80,hz-.30 if m!='happy' else hz-.26),.035,.07,mat('#ffffff'),(180,0,0),r2=.005,bev=0)
    if k=='bear':
        for sx in(-1,1): ball((sx*.52,.0,hz+.50),(.21,.14,.21),c); ball((sx*.52,-.11,hz+.50),(.12,.07,.12),'#ffd9b8')
        ball((0,-.52,hz-.16),(.27,.20,.20),'#ffe6cc'); ball((0,-.71,hz-.06),(.09,.06,.06),mat(INK,.15,0,1)); eyes(m,.30,-ey+.01,ez+.05,.115,c); mouth(m,-.71,hz-.20,.10)
def shot(i,m,w=300,s=36,name=None):
    reset(); pet(i,m); studio(); camera((.45,-8,1.75),(0,0,1.10),lens=114); render(os.path.abspath(f'out/{name or KEY[i]+"_"+m}.png'),w,w,s)
if __name__=='__main__':
    for a in sys.argv[2:]:
        i,m=a.split(':'); shot(int(i),m,*( (260,16) if sys.argv[1]=='t' else (320,40)))
