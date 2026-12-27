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

drone(0,7,.115,.15,.4);drone(17,41.2,.08,.6,.2);drone(47,57.2,.018,1,.4);drone(57.2,60,.16,.3,.6)
for k in np.arange(.35,6.9,.92):add(fx,thump(),k,.6);add(fx,thump(52),k+.24,.4)
for k in np.cumsum(np.r_[17.6,np.linspace(.95,.7,11)]):add(fx,thump(),k,.42);add(fx,thump(52),k+.2,.28)
for k in np.arange(38.2,41.2,.5):add(fx,thump(),k,.55);add(fx,thump(52),k+.18,.35)
add(fx,whoosh(1.0,300,6000),6.4,.55)
pr=lambda k,g:add(fx,bp(rg.standard_normal(int(.18*SR)),2000,7000)*np.hanning(int(.18*SR)),k,g,-.2)
for k in(7.1,7.4,8.6,11.0,14.3):pr(k,.12)
for i in range(10):
    k=7.4+i*.93+rg.random()*.4;t=np.arange(int(.14*SR))/SR
    for j in range(rg.integers(2,4)):add(fx,np.sin(2*np.pi*(2900+rg.random()*900)*t+5*np.sin(2*np.pi*26*t))*np.hanning(len(t)),k+j*.17,.02,rg.uniform(-.9,.9))
n=int(9.8*SR);w=lp(rg.standard_normal(n),700)*np.interp(np.arange(n)/SR,[0,.8,9,9.8],[0,1,1,0]);add(fx,w,7,.05)
sparkle(17.2,1.5,16,.05);add(fx,whoosh(1.5,200,3000),17.1,.22)
for k in(17.9,20.92):add(fx,bell(F(81),.7),k,.07);add(fx,bell(F(88),.7),k+.07,.05)
add(fx,bell(F(98),.5),24.5,.05)
for k in np.arange(27.05,29.2,.26):add(fx,thump(105,.12)+bp(rg.standard_normal(int(.12*SR)),500,2500)*np.exp(-np.arange(int(.12*SR))/SR*50)*.3,k,.12+(k-27)*.1)
add(fx,whoosh(.7,300,3000),28.3,.25)
for k in(38.85,39.35,39.85,40.35,40.85):t=np.arange(int(.22*SR))/SR;add(fx,np.sign(np.sin(2*np.pi*233*t))*np.minimum(1,(.22-t)/.03)*.5+np.sin(2*np.pi*466*t),k,.045)
add(fx,whoosh(1.6,150,8000),39.75,.8);add(fx,boom,41.3,.8);sparkle(41.35,3.4,60,.05)
for i in range(6):k=42.05+i*.42;add(fx,whoosh(.45,400,6000),k-.1,.25,.5 if i%2 else -.5);add(fx,bell(F([74,78,81,83,86,90][i]),1.6),k,.11,.4 if i%2 else -.4)
pr(48.2,.1);pr(54.7,.16);pr(55.0,.12)
add(fx,boom,57.3,.7);add(fx,bell(F(49),2.4),57.35,.3);add(fx,bell(F(55),2.4),57.4,.2);add(fx,whoosh(1.4,200,5000,False),57.3,.3);add(fx,thump(),58.75,.8);add(fx,thump(50),59.0,.6)
mot=[(0,78),(.5,81),(1,86),(2,85),(2.5,81),(3,78),(4,79),(4.5,83),(5,86),(6,81)]
def theme(t0,beat,chords,mel,v=.8,oct=0):
    for i,ch in enumerate(chords):
        for j,m in enumerate(ch):add(mus,piano(m,3.4,v*.75),t0+(i*2+j*.5)*beat,.8,-.25+.12*j)
    for b,m in mel:add(mus,piano(m+oct,3.2,v),t0+b*beat,1,.15)

for k,m in[(1.0,62),(2.4,66),(4.6,64),(5.6,61)]:add(mus,piano(m,3.5,.55),k,.7)
theme(7.3,1.06,[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]],mot,.7);pad([50,57,62,66],7.1,11.8,.012);pad([43,50,59,62],11.4,16.7,.012,1,.6)
for k,m in[(19.4,62),(20.7,61),(22.4,59),(23.4,66),(24.4,64),(25.5,62)]:add(mus,piano(m,3.5,.65),k,.8)
pad([47,54,59,62],22.4,27,.018)
for i in range(9):add(mus,piano([47,54,59,62,59,54,47,54,59][i],1.2,.8),27.0+i*.26,.6)
pad([47,54,59],27,29.6,.02,.2,.8);pad([43,50,59,62],29.4,33.2,.014);pad([50,57,62,66],33.0,36.4,.018);pad([45,52,57,61],36,38.6,.02)
for k,m in[(33.2,78),(34.0,81),(35.0,86),(36.2,85),(36.9,81),(37.5,78)]:add(mus,piano(m,3,.6),k,.8)
pad([46,53,58,64],38.4,41.25,.03,1.6,.08)
pad([38,50,57,62,66],41.3,44.4,.036,.12,1.2);pad([43,50,59,62,67],43.8,47.4,.03,.8,1.2)
for i,m in enumerate([74,78,81,83,86,90]):add(mus,piano(m,3,.85),42.05+i*.42,.8)
for k,m in[(41.35,38),(41.35,50),(43.8,43),(43.8,55)]:add(mus,piano(m,4,.9),k,.8)
theme(47.4,.98,[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]],mot,.58)
theme(54.95,.6,[[50,57,62,66],[43,50,59,62]],[(0,78),(.5,81),(1,86),(2,85),(2.5,81),(3,86)],.85);pad([50,57,62,66,69],54.6,57.25,.03,.5,.3)
pad([36,43,48.5,55],57.3,60,.04,.4,.8)
# reverb
n=int(2.8*SR);ir=np.stack([lp(rg.standard_normal(n),5200)*np.exp(-np.arange(n)/SR*2.3) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
rev=lambda b:np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in(0,1)],1)
# voices
times=json.load(open('times2.json'));amb=np.zeros((N,2));act=np.zeros(N)
for k,t0 in times.items():
    a,_=sf.read(f'vo2/{k}.wav');a=sosfilt(butter(2,85,'high',fs=SR,output='sos'),a);a=a/np.sqrt(np.mean(a[np.abs(a)>.03]**2))*.135
    if k=='m2b':a=a*1.35
    if k[0]=='s':
        t=np.arange(len(a))/SR;d=np.zeros(len(a)+4000)
        for dl,g in((0,.8),(430,.4),(1130,.3),(2600,.18)):d[dl:dl+len(a)]+=a*g
        a=d*.95+.18*np.pad(a*np.sin(2*np.pi*55*t),(0,4000));w=.35
    else:w=.05 if 7<=t0<17 else .16
    add(vo,a,t0,1/1.2/.7071);add(amb,a,t0,w);i=int(t0*SR);act[max(0,i-4000):i+len(a)+6000]=1
k=int(.12*SR);act=fftconvolve(act,np.ones(k)/k)[:N];duck=(1-.5*act)[:,None]
m=np.interp(T,[0,41.18,41.22,41.29,41.3,57.2,57.28,57.3,60],[1,1,0,0,1,1,0,1,1])[:,None]
fr=m
cut=np.interp(T,[16.4,16.9,17.0],[1,0,1])[:,None]
mix=(mus*1.0+rev(mus)*.35)*duck*m*cut+(fx+rev(fx)*.22)*(1-.3*act)[:,None]*fr*cut+(vo+rev(amb))
mix*=np.interp(T,[0,.05,59.4,59.95],[0,1,1,0])[:,None]
mix=np.tanh(mix*1.25)/1.02
sf.write('mix2_raw.wav',mix,SR)
