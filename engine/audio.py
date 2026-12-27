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
drone(0,7,.115,.15,.4);drone(16,33.7,.085,.6,.5);drone(35,41,.05);drone(48,60,.018,2,2)
def thump(f0=62,d=.32):
    t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*(f0*t+16*(1-np.exp(-t*22))/22*2))*np.exp(-t*13)*np.minimum(1,t/.004)
for k in np.arange(.35,6.9,.92):add(fx,thump(),k,.6);add(fx,thump(52),k+.24,.4)
for i,k in enumerate(np.cumsum(np.r_[17,np.linspace(.9,.55,13)])):
    if k<27.3:add(fx,thump(),k,.42);add(fx,thump(52),k+.2,.28)
for k in(44.3,45.4):add(fx,thump(50),k,.33);add(fx,thump(44),k+.24,.22)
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
# cues
add(fx,whoosh(1.0,300,6000),6.4,.55)
for k in(7.5,8.0,8.6,9.1):add(fx,bp(rg.standard_normal(int(.16*SR)),2200,7000)*np.hanning(int(.16*SR)),k,.13,-.2)
for i in range(9):  # birds
    k=7.4+i*.95+rg.random()*.4;t=np.arange(int(.14*SR))/SR
    for j in range(rg.integers(2,4)):add(fx,np.sin(2*np.pi*(2900+rg.random()*900)*t+5*np.sin(2*np.pi*26*t))*np.hanning(len(t)),k+j*.17,.022,rg.uniform(-.9,.9))
n=int(8.6*SR);w=lp(rg.standard_normal(n),700)*np.interp(np.arange(n)/SR,[0,.8,7.6,8.6],[0,1,1,0]);add(fx,w,7,.05)
sparkle(16.3,1.6,16,.05);add(fx,whoosh(1.5,200,3000),16.3,.22)
for k in(17.02,19.78,31.82):add(fx,bell(F(81),.7),k,.07);add(fx,bell(F(88),.7),k+.07,.05)
add(fx,bell(F(98),.5),23.55,.05)
add(fx,whoosh(1.3,200,7000),27.35,.75)
t=np.arange(int(3.5*SR))/SR;boom=np.sin(2*np.pi*(34*t+70*(1-np.exp(-t*9))/9))*np.exp(-t*1.5)+lp(rg.standard_normal(len(t)),1400)*np.exp(-t*2.6)*.7;add(fx,boom,28.6,.75);sparkle(28.65,2.6,46,.05)
for i in range(6):
    k=28.75+i*.52+.5;add(fx,whoosh(.6,400,5000,False),k,.3,.5 if i%2 else -.5);add(fx,bell(F([86,83,81,78,76,74][i]),1.2),k-.45,.10,.4 if i%2 else -.4)
add(fx,whoosh(2.2,150,3500),35.1,.4);sparkle(35.8,2.6,18,.035)
for k in np.arange(37.25,39.5,.25):
    s=thump(105,.12)+bp(rg.standard_normal(int(.12*SR)),500,2500)*np.exp(-np.arange(int(.12*SR))/SR*50)*.3;add(fx,s,k,.2+(k-37)*.08)
for k in(40.15,40.6):add(fx,thump(120,.1),k,.2)
for k in(48.3,48.8,49.0):add(fx,bp(rg.standard_normal(int(.22*SR)),1200,5000)*np.hanning(int(.22*SR)),k,.12)
add(fx,bell(F(90),1.6),49.35,.07);add(fx,bell(F(86),1.6),49.5,.06)
# --- music: one lullaby motif, D major
mot=[(0,78),(.5,81),(1,86),(2,85),(2.5,81),(3,78),(4,79),(4.5,83),(5,86),(6,81)]
def theme(t0,beat,chords,mel,v=.8,oct=0):
    for i,ch in enumerate(chords):
        for j,m in enumerate(ch):add(mus,piano(m,3.4,v*.75),t0+(i*2+j*.5)*beat,.8,-.25+.12*j)
    for b,m in mel:add(mus,piano(m+oct,3.2,v),t0+b*beat,1,.15)
theme(7.35,.98,[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]],mot,.75)
pad([50,57,62,66],7.1,11.2,.012);pad([43,50,59,62],10.9,15.6,.012,1,.5)
for k,m in[(18.6,62),(19.9,61),(21.4,59),(22.3,66),(23.3,64),(24.4,62),(25.4,61)]:add(mus,piano(m,3.5,.65),k,.8)
pad([47,54,59,62],20.8,24.2,.016);pad([43,50,59,62],23.6,27.2,.02);pad([45,52,57,61,64],26.6,28.8,.03,1,.15);pad([38,50,57,62,66],28.6,32,.03,.2,1.4)
for i in range(6):add(mus,piano([86,85,81,78,79,74][i],3,.8),28.75+i*.52,.75)
pad([43,50,55,59,62],35.4,38.2,.02,1.4,.8);pad([45,52,57,61,64],37.4,40.05,.032,.8,.12)
for k,m in[(37.4,69),(37.75,74),(38.1,78),(38.45,81),(38.8,83),(39.15,86)]:add(mus,piano(m,1.4,.8),k,.7)
add(mus,piano(47,4.5,.6),46.1,1);add(mus,piano(54,4,.5),46.7,.9)
theme(48.1,1.02,[[47,54,59,62],[43,50,55,59],[50,57,62,66],[45,52,57,61],[43,50,59,62]],[(3,74),(3.5,73),(4.2,74),(5.0,78)],.55)
theme(55.95,.62,[[50,57,62,66],[43,50,59,62],[50,57,62,69]],[(0,78),(.5,81),(1,86),(2,85),(2.5,81),(3,78),(4,86)],.85)
pad([50,57,62,66,69],52.8,56.2,.016);pad([43,50,59,62,66],55.7,58,.024,.8,.8);pad([38,50,57,62,66,74],57.2,60,.03,.7,1.7)
# reverb
n=int(2.8*SR);ir=np.stack([lp(rg.standard_normal(n),5200)*np.exp(-np.arange(n)/SR*2.3) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
rev=lambda b:np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in(0,1)],1)
# voices
times=json.load(open('times.json'));amb=np.zeros((N,2));act=np.zeros(N)
for k,t0 in times.items():
    a,_=sf.read(f'vo/{k}.wav');a=sosfilt(butter(2,85,'high',fs=SR,output='sos'),a);a=a/np.sqrt(np.mean(a[np.abs(a)>.03]**2))*.135
    if k=='m2b':a=a*1.35
    if k[0]=='s':
        t=np.arange(len(a))/SR;d=np.zeros(len(a)+4000)
        for dl,g in((0,.8),(430,.4),(1130,.3),(2600,.18)):d[dl:dl+len(a)]+=a*g
        a=d*.95+.18*np.pad(a*np.sin(2*np.pi*55*t),(0,4000));w=.35
    else:w=.05 if 7<=t0<16 else .16
    add(vo,a,t0,1/1.2/.7071);add(amb,a,t0,w);i=int(t0*SR);act[max(0,i-4000):i+len(a)+6000]=1
k=int(.12*SR);act=fftconvolve(act,np.ones(k)/k)[:N];duck=(1-.5*act)[:,None]
m=np.interp(T,[0,33.75,33.95,34.95,35.1,40.0,40.1,60],[1,1,0,0,1,1,1,1])[:,None]
fr=np.interp(T,[0,33.7,33.85,34.95,35.0,43.45,43.55,60],[1,1,0,0,1,1,1,1])[:,None]
cut=np.interp(T,[15.2,15.55,15.98,16.0],[1,0,0,1])[:,None]
mix=(mus*1.0+rev(mus)*.35)*duck*m*cut+(fx+rev(fx)*.22)*(1-.3*act)[:,None]*fr*cut+(vo+rev(amb))
mix*=np.interp(T,[0,.05,58.9,59.95],[0,1,1,0])[:,None]
mix=np.tanh(mix*1.25)/1.02
sf.write('mix_raw.wav',mix,SR)
