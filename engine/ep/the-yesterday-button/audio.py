import os;E=os.environ['EP_DIR']
import numpy as np, soundfile as sf, json
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;N=60*SR;T=np.arange(N)/SR;rg=np.random.default_rng(77)
mus=np.zeros((N,2));fx=np.zeros((N,2));vo=np.zeros((N,2))
def flt(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
bp=lambda x,a,b:flt(x,[a,b],'band');lp=lambda x,f:flt(x,f,'low');hp=lambda x,f:flt(x,f,'high')
F=lambda m:440*2**((m-69)/12);tt=lambda d:np.arange(int(d*SR))/SR;nz=lambda d:rg.standard_normal(int(d*SR))
def add(b,s,t,g=1,pan=0):
    i=int(t*SR);n=min(len(s),N-i)
    if n<=0 or i<0:return
    b[i:i+n,0]+=s[:n]*g*np.cos((pan+1)*np.pi/4)*1.2;b[i:i+n,1]+=s[:n]*g*np.sin((pan+1)*np.pi/4)*1.2
# --- hotel lounge quartet: vibraphone, plucked double bass, brushes, muted trumpet
def vib(m,d=1.6):
    t=tt(d);f=F(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*2.3)+.22*np.sin(2*np.pi*f*4*t)*np.exp(-t*7)+.06*np.sin(2*np.pi*f*10*t)*np.exp(-t*25))*(1+.28*np.sin(2*np.pi*5.4*t))*np.minimum(1,t/.003)*np.minimum(1,(d-t)/.1)*.3
def bass(m,d=.42):
    t=tt(d);f=F(m)*(1+.012*np.exp(-t*30));p=2*np.pi*np.cumsum(f)/SR;return(sum(np.sin(p*k)*np.exp(-t*(3+k*1.6))/k**1.2 for k in range(1,7))+lp(nz(d),900)*np.exp(-t*90)*.6)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)*.5
def brush(d=.13,g=1):t=tt(d);return bp(nz(d),2500,9000)*np.sin(np.pi*np.minimum(1,t/d))**.7*np.exp(-t*14)*g
def ride(d=.35):t=tt(d);return(hp(nz(d),7000)*.5+sum(np.sin(2*np.pi*q*t) for q in(5230,6870,8110))*.08)*np.exp(-t*13)
def trp(m,d,bend=0):
    t=tt(d);f=F(m)*2**(bend*(t/d)**2/12)*(1+.006*np.sin(2*np.pi*5.8*t)*np.minimum(1,t/.2));p=2*np.pi*np.cumsum(f)/SR;s=sum(np.sin(p*k)/k**.7 for k in range(1,14));return bp(s,900,3200)*np.minimum(1,t/.025)*np.minimum(1,(d-t)/.05)*.2
def bell(f=1700,d=1.4,g=1):t=tt(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,3),(2.01,.4,5),(2.8,.35,7),(4.1,.15,12)))*np.minimum(1,t/.0015)*.35*g
def jing(k=0):return bell(2600+170*k,.35,.5)
def clunk(f=150,d=.18):t=tt(d);return np.sin(2*np.pi*f*t)*np.exp(-t*26)+bp(nz(d),700,2600)*np.exp(-t*60)*.6
def tick():t=tt(.05);return bp(nz(.05),1500,5000)*np.exp(-t*110)
def whoosh(d,a,b):
    t=tt(d);x=nz(d);lo=bp(x,a,a*2);hi=bp(x,b,b*2);k=t/d;return(lo*(1-k)+hi*k)*np.sin(np.pi*k)**1.5
def slide(a,b,d):t=tt(d);f=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,t/.04)*np.minimum(1,(d-t)/.06)
def crash(t0,g=1,dist=0):
    s=np.zeros(int(1.9*SR));n=int(.35*SR);t=tt(.35);s[:n]+=bp(nz(.35),900,9000)*np.exp(-t*22)*1.0+np.sin(2*np.pi*170*t)*np.exp(-t*30)*.7
    for i in range(46):
        o=int((rg.exponential(.16)+.0)*SR);f=rg.uniform(1500,6200);d=rg.uniform(.05,.3);q=tt(d);a=rg.uniform(.05,.32)*np.exp(-o/SR*1.6);x=sum(np.sin(2*np.pi*f*r*q)*np.exp(-q*(16+9*r)) for r in(1,1.63,2.41))*a
        if o+len(x)<len(s):s[o:o+len(x)]+=x
    if dist:s=lp(s,2600)
    add(fx,s,t0,g,.05);add(fx,s[::1],t0+.013,g*.35,-.7)
def door(t0,op=1):add(fx,bell(1318,1.6),t0-.12,.5);add(fx,bell(1046,1.8),t0+.14,.45);add(fx,lp(nz(.55),700)*np.sin(np.pi*tt(.55)/.55),t0+.05,.3)
# --- swing tune, new, C minor turning to E flat. (beat, note, length)
CH=[(36,[58,62,63,67]),(41,[56,60,63,67]),(46,[56,60,62,65]),(39,[55,58,62,67]),(44,[55,60,63,67]),(38,[56,60,62,65]),(43,[53,59,63,68]),(36,[58,62,63,67])]
LINE=[(0,75,.6),(.67,74,.3),(1,72,.9),(2.67,67,.3),(3,70,.9),(4,72,.6),(4.67,75,.3),(5,79,1.6),(7,77,.6),(7.67,75,.3),(8,74,.9),(9.67,70,.3),(10,65,.9),(11,68,.6),(11.67,70,.3),(12,67,1.8),(14.67,70,.3),(15,72,.6),(15.67,74,.3)]
def combo(t0,t1,bpm,g=1,lead='v',tr=0,drums=1,start=0):
    b=60/bpm;k=0
    while t0+k*b<t1-.02:
        q=k+start;r,c=CH[(q//4)%8];nx=CH[(q//4+1)%8][0];w=[r,c[1]-12 if c[1]-12>r else r+7,r+7,nx+(1 if nx<r else -1)][q%4];tk=t0+k*b
        add(mus,bass(w+tr,b*1.0),tk,.85*g,-.1)
        if drums:
            add(mus,ride(),tk,.10*g,.4)
            if q%2:add(mus,ride(),tk+b*.667,.07*g,.4);add(mus,brush(),tk,.16*g,.25)
        if q%4 in(1,) :
            for m in c:add(mus,vib(m+tr,.5),tk+b*.667,.20*g,-.35)
        k+=1
    for rep in range(8):
        for q,m,l in LINE:
            tk=t0+(q+rep*16-start)*b
            if tk<t0-.01 or tk>=t1-.05:continue
            if 'v' in lead:add(mus,vib(m+tr,1.3),tk,.75*g,.15)
            if 't' in lead:add(mus,trp(m+tr,l*b),tk,.55*g,-.2)
def pluck(t0,b,ns,g=.8):
    for q,m in ns:add(mus,bass(m,b*.9),t0+q*b,g,-.1)
# 0 cold open: vibes stinger, then lounge
for i,m in enumerate([60,67,70,74,79]):add(mus,vib(m,2.2),i*.05,.5,-.3+i*.15)
combo(.35,3.0,132,.85)
# the button hums
hum=lambda a,z,g:add(fx,(np.sin(2*np.pi*110*tt(z-a))+.5*np.sin(2*np.pi*165.6*tt(z-a)))*np.sin(np.pi*tt(z-a)/(z-a))*(1+.4*np.sin(2*np.pi*4*tt(z-a))),a,g)
hum(2.9,4.95,.10);pluck(3.0,.45,[(0,36),(1,37),(2,36),(3,35)],.9);add(mus,vib(66,1.5),3.05,.4);add(mus,vib(72,1.5),3.95,.4)
# luggage
combo(4.95,7.9,152,1,'vt')
for i in range(int(2.9/.09)):add(fx,tick(),4.95+i*.09,.12,-.3+.6*i/32)
add(fx,clunk(200),7.95,.55);add(fx,jing(),7.98,.4)
for i in range(6):add(fx,bell(900+20*(i%2),.12,.6),8.0+i*.075*(1+.05*i),.35*(1-i*.08),.2)
add(mus,trp(74,.45,-7),8.05,.8);add(fx,slide(1100,300,.5),8.47,.09)
crash(9.0,1.0)
for i in range(7):add(fx,bell(rg.uniform(2200,3400),.2,.5),9.9+i*.05,.2,rg.uniform(-.5,.5))
pluck(10.35,.5,[(0,48),(1,47),(2,46),(3,43)],.8)
# press + travel
def travel(t0,t1,g=1):
    add(fx,clunk(320,.1),t0,.6*g);add(fx,bell(880,.5),t0,.35*g);d=t1-t0-.1;add(fx,whoosh(d,300,1500),t0+.1,.45*g);add(fx,slide(900,190,d),t0+.1,.07*g)
    n=int(d*14)
    for i in range(n):add(fx,tick(),t0+.1+d*(i/n)**1.0,.4*g,-.4+.8*i/n)
    for i,m in enumerate([84,81,78,75,72,69,66,63,60,57]):add(mus,vib(m,.8),t0+.1+i*d/10,.45*g,.6-i*.12)
travel(12.6,14.05);door(14.35)
# yesterday: same tune, brighter key
combo(14.75,18.4,144,.95,'v',3)
for i in range(4):add(fx,jing(i%2),14.9+i*.35,.14,0)
for i in range(4):add(fx,clunk(120,.09),14.9+i*.35,.2)
door(18.2);add(mus,trp(80,.16),18.47,.9);add(mus,trp(77,.3,-3),18.62,.9)
for i in range(6):add(fx,clunk(130,.08),18.3+i*.13,.22,-.4)
add(fx,slide(350,1250,.3),19.33,.09);add(fx,slide(1250,260,.33),19.65,.09);crash(20.0,1.0)
pluck(20.75,.36,[(0,36),(1,43),(2,37),(3,44)],.85);travel(21.9,22.7,.8)
door(22.75);combo(22.85,24.15,168,.8,'t',1)
for i in range(8):add(fx,bell(rg.uniform(500,700),.08,.5),22.7+i*.18,.14,.2)
add(fx,slide(1000,280,.45),24.2,.09);crash(24.7,1.0);travel(25.3,26.1,.7)
b=.1
for i in range(9):add(mus,bass(43+i,.12),26.1+i*b,.8);add(mus,trp(67+i,.09),26.1+i*b,.5)
crash(27.0,1.15);add(mus,trp(65,.55,-9),27.05,.7)
# six of them
combo(27.75,29.6,118,.8,'v',0)
for i in range(6):add(fx,jing(i),27.9+i*.18,.22,-.6+i*.24)
add(mus,bass(36,.9),30.0,.9);add(mus,vib(66,2),30.05,.4)
def crick(a,z):
    k=a
    while k<z:add(fx,bell(2300,.15,.4),k,.10,.5);k+=.7
add(mus,trp(63,.35),31.05,.4);add(mus,trp(62,.55,-2),31.4,.4)
# the penny drops: warm slow chords
def pad(ms,d):
    t=tt(d);return sum(np.sin(2*np.pi*F(m+x)*t+m)+.3*np.sin(4*np.pi*F(m+x)*t) for m in ms for x in(-.04,.05))*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.6)*.03
add(mus,vib(79,1.6),32.05,.6);add(mus,vib(84,1.6),32.2,.6);pluck(32.6,.6,[(0,44),(1,43),(2,41)],.6)
for t0,ms,d in[(34.3,[51,58,62,67],2.2),(36.1,[50,56,60,65],2.1)]:add(mus,pad(ms,d),t0,1.3)
for q,m in[(0,75),(.9,74),(1.7,70),(2.5,67)]:add(mus,vib(m,2),34.5+q,.45,.1)
# Orla arrives
door(38.0);add(mus,bass(31,.9),38.45,1);
for i in range(4):add(mus,bass([36,35,34,33][i],.4),38.75+i*.33,.9);add(fx,clunk(420,.07),38.75+i*.33,.45);add(fx,brush(.2,.5),38.8+i*.33,.25)
for i in range(6):add(fx,jing(i),38.12+i*.04,.18,-.5+i*.2)
add(mus,pad([48,55,59,62],3.2),40.1,1.1);pluck(40.4,.75,[(0,36),(1,36),(2,35),(3,35)],.5)
for i in range(5):add(fx,slide(500+60*i,950+60*i,.14),43.38+i*.03,.05,-.6+i*.3);add(fx,jing(i),43.42+i*.04,.3,-.6+i*.3)
add(mus,vib(72,1.4),44.75,.35);add(mus,vib(71,1.4),45.05,.35)
pluck(45.5,.55,[(0,44),(1,48),(2,51),(3,43)],.55);add(mus,pad([56,60,63,67],2.3),45.4,.9)
# curtain: glissando and big chord
add(fx,whoosh(.65,900,3000),48.0,.5);
for i,m in enumerate([63,67,70,74,75,79,82,86,87,91]):add(mus,vib(m,2),48.02+i*.055,.42,-.5+i*.1)
add(mus,pad([51,58,63,67,74],2.9),48.4,1.4);pluck(48.65,.55,[(0,39),(1,43),(2,46),(3,45)],.6)
for i in range(14):add(fx,bell(rg.uniform(2600,4200),.4,.3),48.3+rg.random()*1.2,.1,rg.uniform(-.8,.8))
# finale
combo(50.95,56.3,150,1.05,'vt',3)
for i in range(6):add(fx,jing(i),52.35+i*.05,.25,-.6+i*.24)
crash(56.4,.9,1)
for i in range(5):add(fx,slide(420+40*i,700+40*i,.1),57.18+i*.03,.05,-.6+i*.3)
for i,(m,d) in enumerate([(67,.14),(70,.14),(72,.14)]):add(mus,trp(m,d),58.55+i*.15,.7)
for m in[60,63,67,70,75]:add(mus,vib(m,.95),59.0,.4)
add(mus,bass(36,.8),59.0,1);add(mus,trp(75,.6),59.0,.5);add(fx,bell(1700,.9),59.02,.4)
# room
def mk(d,q,f):
    n=int(d*SR);ir=np.stack([lp(rg.standard_normal(n),f)*np.exp(-np.arange(n)/SR*q) for _ in(0,1)],1);return ir/np.sqrt((ir**2).sum(0))
ir=mk(1.5,4.0,5600);rev=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
times=json.load(open(E+'/times.json'));amb=np.zeros((N,2));act=np.zeros(N)
for k,t0 in times.items():
    a,_=sf.read(f'{E}/vo/{k}.wav');a=flt(a,85,'high');a=a/np.sqrt(np.mean(a[np.abs(a)>.03]**2))*(.17 if k in('c2','d2','g2','i3') else .15)
    w=.05 if k in('b1','c1','d1','e1','e2','i1') else .14
    add(vo,a,t0,1/1.2/.7071);add(amb,a,t0,w);i=int(t0*SR);act[max(0,i-4000):i+len(a)+5000]=1
k=int(.12*SR);act=np.clip(fftconvolve(act,np.ones(k)/k)[:N],0,1);duck=(1-.55*act)[:,None]
mus/=np.quantile(np.abs(mus),.9997);fx*=.55
mix=(mus*.6+rev(mus)*.13)*duck+(fx+rev(fx)*.2)*(1-.35*act)[:,None]+vo+rev(amb)
mix*=np.interp(T,[0,.01,59.6,59.97],[0,1,1,0])[:,None]
out=np.tanh(mix*1.2)/1.02;out=np.stack([flt(out[:,c],16000,'low',4) for c in(0,1)],1);sf.write(E+'/mix_raw.wav',out,SR)
r=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1)
for a in range(0,60,4):print(a,'mus',r(mus*.6*duck,a,a+4),'fx',r(fx,a,a+4),'vo',r(vo,a,a+4))
