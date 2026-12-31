import sys,os; sys.path.insert(0,'.'); from lib2 import *
reset(); world('#0b1024',.9); random.seed(11); D=mat('#141322',.6,0,.2); D2=mat('#1d1a2c',.6,0,.2); W=[mat('#ffc873',.4,0,0,e) for e in(1.2,2.2)]; O=mat('#ff8a3d',.4,0,0,1.6)
def tower(x,y,w,h,m,p=.42,d=None):
    d=d or w; box((x,y,h/2),(w,d,h),m,.0); nx=max(2,int(w/.26)); nz=int(h/.36)
    for i in range(nx):
        for j in range(nz):
            if random.random()<p: box((x-w/2+(i+.5)*w/nx,y-d/2-.01,.25+j*.36),(w/nx*.5,.02,.17),random.choice(W+[W[0],O]),0)
for i in range(26): tower(-12.5+i+random.uniform(-.2,.2),9+random.uniform(0,2),random.uniform(.7,1.1),random.uniform(1.5,4.2),D,.28)
for x,h,w in((-8.6,5.2,1.3),(-6.6,3.6,1.5),(-4.4,6.0,1.0),(4.3,4.6,1.5),(6.2,6.6,1.15),(8.3,4.0,1.6),(-10.6,3.6,1.6),(10.4,5.4,1.3)): tower(x,6+random.uniform(0,1),w,h,D2,.45)
# Palace of Culture
S=mat('#5a4636',.7); Sx=0; lit=mat('#ffb45e',.4,0,0,2.4)
def st(w,z0,z1,p=.5): 
    box((Sx,5,(z0+z1)/2),(w,w*.8,z1-z0),S,.03); n=max(3,int(w/.2)); 
    for i in range(n):
        for j in range(int((z1-z0)/.3)):
            if random.random()<p: box((Sx-w/2+(i+.5)*w/n,5-w*.4-.012,z0+.18+j*.3),(w/n*.42,.02,.16),W[1],0)
st(4.6,0,1.5); st(2.6,1.5,2.2); st(1.55,2.2,5.0,.6); st(1.2,5.0,5.6); st(.8,5.6,6.1,.4)
for x in(-2.05,2.05): 
    box((Sx+x,4.4,1.0),(.8,.8,2.0),S,.03); cyl((Sx+x,4.4,2.15),.3,.3,S,r2=.12)
for x in(-.68,.68): cyl((Sx+x,4.5,5.2),.08,.5,S,r2=.02)
ball((Sx,4.44,5.34),(.36,.05,.36),mat('#fff0c8',.4,0,0,3)); [tube([(Sx,4.37,5.34),(Sx+dx,4.37,5.34+dz)],.022,mat('#17110f')) for dx,dz in((-.02,.28),(.03,.20))]
cyl((Sx,5,6.35),.26,.5,S,r2=.12); cyl((Sx,5,7.3),.07,1.6,mat('#c9a86a',.3,0,.5),r2=.01); ball((Sx,4.95,8.12),.05,mat('#ff3a2a',.3,0,0,10))
box((0,2,-.05),(40,14,.1),mat('#0d0f1c',.12,0,1),0)
area((-5,-2,1),(0,5,3.5),420,3,'#ff9a50'); area((5,-2,1),(0,5,3.5),420,3,'#ff7a4a'); area((0,0,9),(0,5,4),160,4,'#6a8aff')
camera((0,-11,3.6),(0,5,3.9),lens=36)
render(os.path.abspath('out/b_ny.png'),1600,900,32,False)
