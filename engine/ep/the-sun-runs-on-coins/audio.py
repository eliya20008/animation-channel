import os;E=os.environ['EP_DIR']
import numpy as np, soundfile as sf, json
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;N=60*SR;T=np.arange(N)/SR;rg=np.random.default_rng(21)
mus=np.zeros((N,2));fx=np.zeros((N,2));vo=np.zeros((N,2))
def flt(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
bp=lambda x,a,b:flt(x,[a,b],'band');lp=lambda x,f:flt(x,f,'low')
F=lambda m:440*2**((m-69)/12);tt=lambda d:np.arange(int(d*SR))/SR;nz=lambda d:rg.standard_normal(int(d*SR))
def add(b,s,t,g=1,pan=0):
    i=int(t*SR);n=min(len(s),N-i)
    if n<=0 or i<0:return
    b[i:i+n,0]+=s[:n]*g*np.cos((pan+1)*np.pi/4)*1.2;b[i:i+n,1]+=s[:n]*g*np.sin((pan+1)*np.pi/4)*1.2
# --- a small toy orchestra
def pizz(m,d=.7):
    t=tt(d);f=F(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+2.6*k))/k**1.15 for k in range(1,9) if f*k<9000)*np.minimum(1,t/.003)*.4
def clar(m,d):
    t=tt(d);f=F(m);v=.004*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.25);ph=2*np.pi*f*(t+v/5.2)
    return sum(a*np.sin(ph*k) for k,a in((1,1),(2,.08),(3,.42),(4,.05),(5,.2),(7,.09)))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.06)*.22
def tuba(m,d=.32):
    t=tt(d);f=F(m);return sum(np.sin(2*np.pi*f*k*t)/k**1.5 for k in range(1,7))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.09)*np.exp(-t*2)*.42
def horn(ms,d,g=1):
    t=tt(d);s=0
    for m in ms:
        for dt in(-.05,.06):s=s+sum(np.sin(2*np.pi*F(m+dt)*k*t+k)/k**1.35*np.minimum(1,t*(14/k+3)) for k in range(1,8))
    return s*np.minimum(1,t/.04)*np.minimum(1,(d-t)/.18)*g*.09
def glock(m,d=1.5):
    t=tt(d);f=F(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*4)+.35*np.sin(2*np.pi*f*2.756*t)*np.exp(-t*9)+.12*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*16))*np.minimum(1,t/.002)*.3
def shaker(d=.06):return flt(nz(d),6000,'high')*np.exp(-tt(d)*55)
def ding(f=1318,d=2.6):
    t=tt(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,1.7),(1.003,.6,1.8),(2.0,.35,2.6),(2.76,.45,3.6),(5.4,.2,7)))*np.minimum(1,t/.0015)*.4
def tink(f=2600,d=.5):
    t=tt(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,11),(1.47,.6,13),(2.31,.5,17),(3.2,.3,24)))*np.minimum(1,t/.001)*.3
def slide(a,b,d,k=1):
    t=tt(d);f=a*(b/a)**(t/d)**k;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.08)
def clunk(f=150,d=.18):t=tt(d);return(np.sin(2*np.pi*f*t)*np.exp(-t*26)+bp(nz(d),700,2600)*np.exp(-t*60)*.6)
def tick():t=tt(.05);return bp(nz(.05),1500,5000)*np.exp(-t*110)
# the tune (new, F major): bouncy eight-bar phrase, notes as (beat, midi, length)
TUNE=[(0,72,.5),(.5,77,.5),(1,81,.9),(2,79,.5),(2.5,76,.5),(3,74,.9),(4,74,.5),(4.5,79,.5),(5,82,.9),(6,81,.5),(6.5,77,.5),(7,72,.9),(8,70,.5),(8.5,74,.5),(9,79,.5),(9.5,82,.5),(10,84,1),(11,81,.5),(11.5,79,.5),(12,77,1.4)]
CH=[(41,[65,69,72]),(36,[64,67,72]),(43,[62,67,70]),(41,[65,69,72]),(46,[62,65,70]),(36,[64,67,70]),(41,[65,69,72])]
def band(t0,b,upto=14,g=1,lead='c',br=True):
    for i,(r,c) in enumerate(CH):
        for h in(0,1):
            k=i*2+h
            if k>=upto:return_=1;continue
            add(mus,tuba(r if h==0 else r+(7 if r<43 else -5)),t0+k*b,.5*g,-.15)
            for m in c:add(mus,pizz(m,.5),t0+(k+.5)*b,.24*g,.25)
            add(mus,shaker(),t0+(k+.5)*b,.05*g,.4);add(mus,shaker(),t0+k*b,.03*g,.4)
        if br and i*2<upto:add(mus,horn(c,min(2,upto-i*2)*b*.95,.55),t0+i*2*b,g,-.3)
    for q,m,l in TUNE:
        if q>=upto:break
        if 'c' in lead:add(mus,clar(m,l*b*.95),t0+q*b,.75*g,.05)
        if 'g' in lead:add(mus,glock(m+12,1.0),t0+q*b,.42*g,.3)
        if 'p' in lead:add(mus,pizz(m,.6),t0+q*b,.7*g,.05)
def pz(t0,b,ns,g=.7,oct=0):
    for q,m in ns:add(mus,pizz(m+oct,.7),t0+q*b,g,-.1)
# 0-4.6 before dawn: tiptoe and music box
b=.46;pz(.0,b,[(0,53),(1,60),(2,57),(3,60),(4,55),(5,60),(6,58),(7,60),(8,53),(9,60)],.7)
for q,m in[(0,84),(1.5,81),(3,79),(4,82),(5.5,79),(7,76),(8,77)]:add(mus,glock(m,1.4),q*b,.5,.3)
# 4.6 the coin rings somewhere inside, the sun goes up
add(fx,clunk(220,.15),4.35,.35);add(fx,tink(2300),4.42,.3)
D1=lp(ding(1318),2600);add(fx,D1,4.55,.45)
def rise(t0,d,g):
    add(fx,slide(220,880,d,.7),t0,.09*g)
    for i in range(int(d*16)):add(fx,tick(),t0+i/16,.35*g,-.2)
    add(mus,horn([53,60,65,69],d+.5,1.0),t0+.1,g*.9)
    for i,m in enumerate([65,69,72,77,81,84,89]):add(mus,glock(m+12,1.3),t0+.15+i*.13*d/1.2,.5*g,-.4+i*.13)
rise(4.75,1.2,.6);band(6.1,.31,6,.6,'cg')
# 8-11.2 last coin
pz(8.05,.4,[(0,53),(1,52),(2,50),(3,49)],.75)
add(fx,clunk(180),8.95,.35);add(fx,clunk(150),9.5,.3)
for i in range(16):add(fx,bp(nz(.05),500,2000)*np.hanning(int(.05*SR)),9.75+i*.085,.10*(1-i/22),i/16-.5)
for i,(m,d) in enumerate([(62,.22),(61,.22),(60,.22),(59,.75)]):
    t=tt(d);w=1+.012*np.sin(2*np.pi*6*t)*(i==3);f=F(m-5)*w;ph=2*np.pi*np.cumsum(f)/SR;add(mus,sum(np.sin(ph*k)/k**1.1 for k in range(1,9))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.08)*.12,10.1+i*.24,.9)
# 11.2-14.7 sundown
add(fx,slide(700,150,2.2),11.35,.08);add(mus,horn([50,57,62,65],3.0,.7),11.3,.9);add(mus,horn([46,53,58,62],1.6,.6),13.3,.8)
for q,m in[(0,81),(1,77),(2,74),(3.2,69)]:add(mus,glock(m,1.8),11.5+q*.62,.5,.2)
def crickets(a,z,g):
    k=a
    while k<z:
        for j in range(3):t=tt(.035);add(fx,np.sin(2*np.pi*4300*t)*np.hanning(len(t)),k+j*.05,g,.6)
        k+=.62
crickets(13.2,14.6,.03);crickets(17.9,25.8,.022);crickets(54.6,55.9,.03);crickets(58.9,59.6,.03)
# 14.7-17.7 panic
b=.17
for i in range(17):
    add(mus,tuba([38,45,37,44][i%4],.15),14.72+i*b,.5);add(mus,pizz([62,65,68,71,74,71,68,65][i%8],.3),14.72+i*b+b/2,.6,.2)
for i in range(26):add(fx,clunk(rg.uniform(90,130),.09),14.75+i*.11,.16,rg.uniform(-.8,.8))
add(fx,bp(nz(.5),300,5000)*np.exp(-tt(.5)*9),17.35,.35);
for i in range(5):add(fx,tink(rg.uniform(900,1700),.4),17.36+i*.07,.3,rg.uniform(-.5,.5))
# 17.75-28.4 sneaking, D minor
def sneak(t0,t1,g):
    b=.36;r=[50,57,53,57,49,57,52,57,48,57,52,55,46,53,45,49];i=0
    while t0+i*b<t1:
        add(mus,pizz(r[i%16],.6),t0+i*b,.8*g,-.15)
        if i%2:add(mus,shaker(),t0+i*b,.035*g,.4)
        i+=1
    for q,m,l in[(0,62,.4),(1,65,.4),(2,68,1.4),(4,69,.4),(5,65,.4),(6,61,1.6),(9,62,.4),(10,65,.4),(11,70,1.3),(13,69,.4),(14,64,1.6),(17,62,.4),(18,65,.4),(19,68,1.4),(21,69,.4),(22,73,.4),(23,74,2)]:
        if t0+q*b<t1-.3:add(mus,clar(m-12,l*b),t0+q*b,.55*g,.2)
sneak(17.8,28.3,.95)
for i in range(6):add(fx,clunk(260,.12),22.85+i*.5,.28,-.2)
for i in range(4):add(fx,clunk(95,.14),26.1+i*.42,.25)
# machine hum inside
for a,z in((26,40.4),(42.8,50.2)):
    n=int((z-a)*SR);t=np.arange(n)/SR;e=np.minimum(1,t/.2)*np.minimum(1,(t[-1]-t)/.2);add(fx,(np.sin(2*np.pi*55*t)*.5+np.sin(2*np.pi*82.5*t)*.25+lp(rg.standard_normal(n),220)*.5)*e,a,.03)
    k=a+.3
    while k<z:add(fx,tick(),k,.10,-.4);k+=.5
# 28.6 the hoard
add(mus,horn([53,60,65,69,72],2.6,1),28.6,.85)
for i in range(26):
    q=i/26;add(mus,glock([77,81,84,88,89,93,96][i%7]+(0 if i%2 else -12),1.2),28.6+q*2.0,.24,np.sin(i*2)*.7);add(fx,tink(rg.uniform(2200,3900),.35),28.7+rg.random()*2.2,.07,rg.uniform(-.8,.8))
# snoring
for k in np.arange(31.3,37.2,2.1):
    t=tt(.95);s=bp(nz(.95),120,700)*(.5+.5*np.sign(np.sin(2*np.pi*27*t)))*np.sin(np.pi*t/.95)**1.5;add(fx,s,k,.5,.3)
    add(fx,slide(620,980,.8)*np.sin(np.pi*tt(.8)/.8),k+1.05,.035,.3)
pz(31.4,.52,[(0,53),(2,60),(4,58),(6,52)],.5)
# the loose coin
HOP=[34.95,35.45,35.95,36.4,36.8]
for i,h in enumerate(HOP):add(fx,tink(2500+i*160,.6),h,.55,-.4+i*.1)
add(mus,sum(np.sin(2*np.pi*F(m)*tt(1.3)) for m in(62,65,68))*np.sin(2*np.pi*13*tt(1.3))*np.linspace(0,1,int(1.3*SR))**2*.05,35.9,1)
add(fx,ding(),37.3,1.0)
# awake, cranking
add(fx,slide(180,900,.28),37.62,.22)
k=38.95;st=.15
while k<40.45:add(fx,clunk(300,.1),k,.3,.4);add(fx,tick(),k+st/2,.4,.4);k+=st;st=max(.055,st*.93)
for i in range(9):add(mus,pizz(53+[0,4,7,12,16,19,24,28,31][i],.4),38.95+i*.16,.7);
rise(40.5,1.0,1.05);band(41.5,.31,4,.85,'cg')
def cheer(t0,d,g):
    for i in range(9):
        f=rg.uniform(190,420);t=tt(d);ph=2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*t/d)+.01*np.sin(2*np.pi*6*t+i)))/SR;src=sum(np.sin(ph*k)/k for k in range(1,14));add(fx,(bp(src,600,1100)+.6*bp(src,1100,1700))*np.sin(np.pi*t/d)**.7,t0+rg.random()*.2,g*.07,rg.uniform(-.8,.8))
cheer(41.1,1.5,1)
# 42.8 talk
pz(42.9,.42,[(0,53),(2,57),(4,55),(5,52),(6,53)],.55);add(fx,ding(),46.36,.6)
pz(47.1,.44,[(0,50),(1,57),(2,53),(3,57),(4,49),(5,57)],.55)
add(mus,tuba(41,.35),49.75,.8);add(mus,tuba(36,.5),50.0-.02,.0)
# 50.2 coins for everyone
band(50.2,.325,14,.95,'cg')
for i in range(40):add(fx,tink(rg.uniform(2100,3600),.35),50.3+rg.random()*4.0,.06,rg.uniform(-.9,.9))
cheer(50.15,1.0,.5)
# 54.7 good morning, sun up, and down again
rise(56.02,.7,.95)
for q,m in[(0,81),(1,77),(2,79),(3,72),(4,70),(5,76),(6,77)]:add(mus,glock(m,1.8),57.0+q*.36,.4,.2)
add(fx,slide(800,130,1.1),58.25,.09);add(mus,tuba(41,.5),59.2,.8);add(mus,pizz(53,.7),59.2,.7);add(mus,pizz(65,.7),59.2,.6)
# reverb
def mk(d,q,f):
    n=int(d*SR);ir=np.stack([lp(rg.standard_normal(n),f)*np.exp(-np.arange(n)/SR*q) for _ in(0,1)],1);return ir/np.sqrt((ir**2).sum(0))
ir=mk(1.6,3.6,5200);rev=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
times=json.load(open(E+'/times.json'));amb=np.zeros((N,2));act=np.zeros(N)
for k,t0 in times.items():
    a,_=sf.read(f'{E}/vo/{k}.wav');a=flt(a,85,'high');a=a/np.sqrt(np.mean(a[np.abs(a)>.03]**2))*(.15 if k!='g2' else .17)
    w=.17 if k in('e1','f1','f2') else .3 if k=='g2' else .04
    add(vo,a,t0,1/1.2/.7071);add(amb,a,t0,w);i=int(t0*SR);act[max(0,i-4000):i+len(a)+5000]=1
k=int(.12*SR);act=np.clip(fftconvolve(act,np.ones(k)/k)[:N],0,1);duck=(1-.55*act)[:,None]
mus/=np.abs(mus).max();fx*=.5
mix=(mus*.72+rev(mus)*.15)*duck+(fx+rev(fx)*.2)*(1-.4*act)[:,None]+vo+rev(amb)
mix*=np.interp(T,[0,.02,59.5,59.95],[0,1,1,0])[:,None]
out=np.tanh(mix*1.2)/1.02;out=np.stack([flt(out[:,c],16000,'low',4) for c in(0,1)],1);sf.write(E+'/mix_raw.wav',out,SR)
r=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1)
for a in range(0,60,4):print(a,'mus',r(mus*.55*duck,a,a+4),'fx',r(fx,a,a+4),'vo',r(vo,a,a+4))
