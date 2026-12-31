import os;E=os.environ['EP_DIR']
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from fractions import Fraction
k=Kokoro('models/kokoro-v1.0.onnx','models/voices-v1.0.bin')
# voice, pitch factor
V={'nilo':('am_michael',1.13),'n2':('am_michael',1.19),'n3':('am_michael',1.08),'orla':('bf_isabella',.95)}
L=[('a1','nilo',"Our elevator has a button for yesterday.",1.0),
('a2','nilo',"Rule one: never press it.",.98),
('b1','nilo',"Then, on my first day, I met the boss's favorite vase.",1.06),
('b2','nilo',"So... I pressed it.",.95),
('c1','nilo',"Yesterday! The vase was fine. All I had to do was hold it.",1.08),
('c2','n2',"Don't touch it!",1.1),
('d1','nilo',"So we both went back.",1.0),
('d2','n3',"Don't listen to him!",1.1),
('e1','nilo',"By midnight, there were six of me.",1.0),
('e2','nilo',"And zero vases.",.9),
('f1','nilo',"Wait. Nobody else ever broke it.",.98),
('f2','nilo',"It was always me... trying to fix it.",.94),
('g1','nilo',"Madam Orla? I broke your vase. I'm sorry.",.95),
('h1','orla',"Every new bellhop breaks that vase.",1.0),
('h2','orla',"You are the first one to say sorry.",.97),
('i1','nilo',"So I got the job. All six of me.",1.03),
('i2','nilo',"And nobody ever touched that button again.",1.03)]
def make(t,v,p,s):
    a,sr=k.create(t,voice=v,speed=s*.93/p,lang='en-gb' if v[0]=='b' else 'en-us')
    f=Fraction(1/p).limit_denominator(50);a=resample_poly(resample_poly(a,f.numerator,f.denominator),2,1)
    i=np.where(np.abs(a)>.012)[0];return a[max(0,i[0]-900):i[-1]+2400]
for n,w,t,s in L:
    v,p=V[w];a=make(t,v,p,s);a=a/np.abs(a).max()*.8;sf.write(f'{E}/vo/{n}.wav',a,48000);print(n,round(len(a)/48000,2),t)
# all the Nilos together
def chorus(n,text,ps,seed,sp):
    R=np.random.default_rng(seed);b=np.zeros(48000*4);m=0
    for p in ps:
        a=make(text,'am_michael',p,1.05);a=a/np.sqrt((a**2).mean());o=int(R.uniform(0,sp)*48000);b[o:o+len(a)]+=a;m=max(m,o+len(a))
    b=b[:m];b=b/np.abs(b).max()*.85;sf.write(f'{E}/vo/{n}.wav',b,48000);print(n,round(m/48000,2),text)
chorus('g2',"Me too!",[1.19,1.08,1.23,1.03,1.15],5,.3)
chorus('i3',"It was him!",[1.13,1.19,1.08,1.23,1.03,1.16],9,.1)
