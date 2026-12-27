import os;E=os.environ['EP_DIR']
import numpy as np, soundfile as sf, json
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;N=60*SR;T=np.arange(N)/SR;rg=np.random.default_rng(7)
mus=np.zeros((N,2));fx=np.zeros((N,2));vo=np.zeros((N,2))
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def add(b,s,t,g=1,pan=0):
    i=int(t*SR);n=min(len(s),N-i)
    if n<=0:return
    b[i:i+n,0]+=s[:n]*g*np.cos((pan+1)*np.pi/4)*1.2;b[i:i+n,1]+=s[:n]*g*np.sin((pan+1)*np.pi/4)*1.2
def env(t,a,b,c,d):return np.interp(t,[a,b,c,d],[0,1,1,0])
F=lambda m:440*2**((m-69)/12)
def piano(m,d=3.2,v=1):
    t=np.arange(int(d*SR))/SR;f=F(m);s=0
    for k in range(1,9):
        fk=f*k*np.sqrt(1+.0004*k*k)
        if fk>9000:break
        s=s+np.sin(2*np.pi*fk*t+k)*np.exp(-t*(.9+.55*k)*(f/260)**.35)/k**(1.75-.3*v)
    s+=lp(rg.standard_normal(len(t)),900)*np.exp(-t*60)*.25
    return s*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.25)*v*.3
def pad(ms,t0,t1,g=.05,fa=1.2,fr=1.5):
    n=int((t1-t0)*SR);t=np.arange(n)/SR;e=np.minimum(1,t/fa)*np.minimum(1,(t[-1]-t)/fr);e=e*e*(3-2*e)
    for ch in(0,1):
        s=0
        for m in ms:
            for dt in(-.07,.05,.11):
                f=F(m+dt*(1 if ch else -1));ph=rg.random()*6
                s=s+sum(np.sin(2*np.pi*f*k*t+ph*k)/k**2 for k in(1,2,3,4))*(1+.15*np.sin(2*np.pi*.23*t+ph))
        i=int(t0*SR);mus[i:i+n,ch]+=(s*e*g)[:N-i]
# --- chamber drone + heartbeat
def drone(t0,t1,g,fa=1.,fr=1.):
    n=int((t1-t0)*SR);t=np.arange(n)/SR+t0;e=np.minimum(1,(t-t0)/fa)*np.minimum(1,(t1-t)/fr)
    for c in(0,1):
        s=sum(a*np.sin(2*np.pi*f*t+c*.9+.6*np.sin(2*np.pi*.11*t*(1+i*.3))) for i,(f,a) in enumerate([(36.7,.7),(55,.6),(73.4,.8),(110,.45),(146.8,.22),(220.5,.1)]))
        s*=(.8+.2*np.sin(2*np.pi*.37*t+c));s+=bp(rg.standard_normal(n),250,900)*.35*(.6+.4*np.sin(2*np.pi*.21*t+c*2))
        i=int(t0*SR);fx[i:i+n,c]+=s*e*g
def thump(f0=62,d=.32):
    t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*(f0*t+16*(1-np.exp(-t*22))/22*2))*np.exp(-t*13)*np.minimum(1,t/.004)
def whoosh(d,lo,hi,up=True):
    n=int(d*SR);t=np.linspace(0,1,n);x=rg.standard_normal(n);o=np.zeros(n)
    B=8;
    for b in range(B):
        c=lo*(hi/lo)**(b/(B-1));w=np.exp(-((t if up else 1-t)*(B-1)-b)**2/1.2);o+=bp(x,c*.7,c*1.4)*w
    return o*np.sin(np.pi*t)**.8
def bell(f,d=1.4):
    t=np.arange(int(d*SR))/SR;return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in[(1,1,3.2),(2.76,.4,5),(5.4,.16,8)])*np.minimum(1,t/.003)
def sparkle(t0,d,n,g,down=False):
    for i in range(n):
        q=rg.random();add(fx,bell(F(rg.choice([74,76,78,81,83,86,88,90,93])),.9),t0+q*d,g*(1-q*.6),rg.uniform(-.8,.8))

t=np.arange(int(3.5*SR))/SR;boom=np.sin(2*np.pi*(34*t+70*(1-np.exp(-t*9))/9))*np.exp(-t*1.5)+lp(rg.standard_normal(len(t)),1400)*np.exp(-t*2.6)*.7;

drone(0,7,.15,.15,.4);drone(13,17.6,.05,1,.6);drone(18,39,.085,.6,1);drone(39,45,.05,1,.1);drone(50,53,.02,.5,.5)
for k in np.arange(.3,6.6,.92):add(fx,thump(),k,.7);add(fx,thump(52),k+.24,.45)
for k in np.arange(18.4,31,.9):add(fx,thump(),k,.42);add(fx,thump(52),k+.22,.28)
fl=lambda k,g:add(fx,bp(rg.standard_normal(int(.14*SR)),400,3000)*np.hanning(int(.14*SR)),k,g)
for k in np.arange(.2,6.6,.45):fl(k,.22)
for k in np.arange(13.1,17.5,.4):fl(k,.22)
add(fx,bell(F(49),2.4),.1,.3);add(fx,whoosh(1.0,300,6000),6.1,.5);add(fx,bell(F(49),2.4),13.2,.25);add(fx,whoosh(1.2,150,3000),12.8,.4)
for i in range(6):
    k=7.3+i*.9;t=np.arange(int(.14*SR))/SR
    for z in range(2):add(fx,np.sin(2*np.pi*(2900+rg.random()*900)*t+5*np.sin(2*np.pi*26*t))*np.hanning(len(t)),k+z*.17,.02,rg.uniform(-.9,.9))
n=int(10.6*SR);w=lp(rg.standard_normal(n),700)*np.interp(np.arange(n)/SR,[0,.8,9.6,10.6],[0,1,1,0]);add(fx,w,7.2,.05);add(fx,w[:int(6.9*SR)]*np.interp(np.arange(int(6.9*SR))/SR,[0,6,6.9],[1,1,0]),53,.05)
sparkle(7.6,5,20,.025);sparkle(19,8,18,.02)
for k in(13.92,50.32):add(fx,bell(F(81),.7),k,.07);add(fx,bell(F(88),.7),k+.07,.05)
add(fx,whoosh(2.0,120,3000),26.4,.5);add(fx,boom,28,.55)
for k in np.arange(28.4,31.1,.57):add(fx,thump(80,.3),k,.45)
for k in(39.5,39.9,40.3,40.7):add(fx,thump(120,.1),k,.2)
add(fx,bell(F(90),1.6),41.1,.08);add(fx,bell(F(86),1.6),44.4,.1);add(fx,whoosh(1.0,300,8000),44.0,.5);add(fx,boom,45,.7);sparkle(45.05,4.6,70,.05);add(fx,whoosh(1.8,300,6000),48.4,.3)
add(fx,whoosh(.8,500,7000),52.4,.4)
for k in np.arange(53.4,55.9,.57):fl(k,.12)
for k in np.arange(56.0,59,.26):fl(k,.14)
mot=[(0,78),(.5,81),(1,86),(2,85),(2.5,81),(3,78),(4,79),(4.5,83),(5,86),(6,81)]
def theme(t0,beat,chords,mel,v=.8,oct=0):
    for i,ch in enumerate(chords):
        for j,m in enumerate(ch):add(mus,piano(m,3.4,v*.75),t0+(i*2+j*.5)*beat,.8,-.25+.12*j)
    for b,m in mel:add(mus,piano(m+oct,3.2,v),t0+b*beat,1,.15)


pad([38,45,50,53],.1,6.9,.03,.3,.5)
for k,m in[(.8,62),(1.7,65),(3.2,64),(4.6,61),(5.6,57)]:add(mus,piano(m,3.5,.7),k,.8)
theme(7.3,1.05,[[50,57,62,65],[46,53,58,62],[43,50,55,58]],[(0,77),(.5,81),(1,86),(2,84),(2.5,81),(3,77),(4,79),(5,74)],.6);pad([50,57,62,65],7.2,12.9,.012)
pad([37,44,50,55],12.9,17.7,.03,.6,.5)
for k,m in[(18.6,62),(20,65),(21.2,64),(22.4,57),(23.4,62),(24.4,69),(25.4,65)]:add(mus,piano(m,3.6,.65),k,.85)
pad([46,53,58,62],18.4,23,.018);pad([45,52,57,61],22.8,27.9,.022)
pad([38,44,50,56],27.6,32.4,.028,.6,1)
for k,m in[(32.7,74),(33.7,77),(34.8,81),(36.2,80),(37.3,77),(38.3,74)]:add(mus,piano(m,3.6,.55),k,.75)
pad([46,53,58,62],32.4,36.2,.016);pad([43,50,55,58],36,39.6,.018)
for k,m in[(39.6,62),(40.4,66),(41.2,69),(42.2,74),(43.2,73),(44.0,76)]:add(mus,piano(m,3.6,.65),k,.85)
pad([43,50,59,62],39.4,42.4,.016);pad([45,52,57,61,64],42.2,44.96,.03,1,.1)
pad([38,50,57,62,66],45,47.8,.036,.12,1);pad([43,50,59,62,67],47.3,50.4,.026,.7,1.2)
theme(45.05,.62,[[50,57,62,66],[43,50,59,62],[45,52,57,61],[43,50,59,62]],mot,.85)
pad([45,52,57,61,64],50.2,53,.018)
theme(53.0,.7,[[50,57,62,66],[47,54,59,62],[43,50,59,62],[45,52,57,61]],mot,.85);pad([50,57,62,66],52.9,55.8,.022,.5);pad([43,50,59,62,67],55.4,58.3,.028)
pad([38,50,57,62,66,74],58.2,60,.04,.15,1);add(mus,piano(50,3,1),58.55,1);add(mus,piano(86,3,.9),58.55,.9)
# reverb
n=int(2.8*SR);ir=np.stack([lp(rg.standard_normal(n),5200)*np.exp(-np.arange(n)/SR*2.3) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
rev=lambda b:np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in(0,1)],1)
# voices
times=json.load(open(E+'/times.json'));amb=np.zeros((N,2));act=np.zeros(N)
for k,t0 in times.items():
    a,_=sf.read(f'{E}/vo/{k}.wav');a=sosfilt(butter(2,85,'high',fs=SR,output='sos'),a);a=a/np.sqrt(np.mean(a[np.abs(a)>.03]**2))*.135
    if k=='m2b':a=a*1.35
    if k[0]=='s':
        t=np.arange(len(a))/SR;d=np.zeros(len(a)+4000)
        for dl,g in((0,.8),(430,.4),(1130,.3),(2600,.18)):d[dl:dl+len(a)]+=a*g
        a=d*.95+.18*np.pad(a*np.sin(2*np.pi*55*t),(0,4000));w=.35
    elif k[0] in 'rt' and k in('r2','r3','t2'):w=.34
    else:w=.05 if 7<=t0<18 or t0>=53 else .16
    add(vo,a,t0,1/1.2/.7071);add(amb,a,t0,w);i=int(t0*SR);act[max(0,i-4000):i+len(a)+6000]=1
k=int(.12*SR);act=fftconvolve(act,np.ones(k)/k)[:N];duck=(1-.5*act)[:,None]
m=np.interp(T,[0,44.88,44.92,44.99,45,60],[1,1,0,0,1,1])[:,None]
fr=m
cut=np.interp(T,[17.3,17.9,18.0],[1,0,1])[:,None]
mix=(mus*1.0+rev(mus)*.35)*duck*m*cut+(fx+rev(fx)*.22)*(1-.3*act)[:,None]*fr*cut+(vo+rev(amb))
mix*=np.interp(T,[0,.05,59.4,59.95],[0,1,1,0])[:,None]
mix=np.tanh(mix*1.25)/1.02
sf.write(E+'/mix_raw.wav',mix,SR)
