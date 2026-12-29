import os;E=os.environ['EP_DIR']
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from fractions import Fraction
k=Kokoro('models/kokoro-v1.0.onnx','models/voices-v1.0.bin')
# voice, pitch factor
V={'posy':('af_bella',1.10),'mayor':('bm_george',.94),'dob':('am_puck',1.24)}
L=[('a1','posy',"In our town, sunrise costs one gold coin.",1.0),
('a2','posy',"My job? Pay the sun... on time.",.96),
('b1','mayor',"Posy... that was the last one.",.95),
('b2','posy',"So the next day... there was no next day.",.98),
('b3','mayor',"Nobody panic!",1.05),
('c1','posy',"A hundred years of coins went into that machine.",1.05),
('c2','posy',"So who was taking them?",1.0),
('c3','posy',"I climbed in to catch a thief.",1.0),
('d1','posy',"But every coin was still there.",.95),
('d2','posy',"And so was... he?",.9),
('e1','dob',"Is it morning already?!",1.12),
('f1','posy',"Wait. You never spent our gold?",1.02),
('f2','dob',"Gold? I just need the ding!",1.0),
('f3','posy',"We paid a fortune... for an alarm clock.",.98),
('g1','posy',"So we took our coins back. Now sunrise costs one good morning.",1.03),
('g3','dob',"Five more minutes...",.86)]
def make(t,v,p,s):
    a,sr=k.create(t,voice=v,speed=s*.87/p,lang='en-gb' if v[0]=='b' else 'en-us')
    f=Fraction(1/p).limit_denominator(50);a=resample_poly(resample_poly(a,f.numerator,f.denominator),2,1)
    i=np.where(np.abs(a)>.012)[0];return a[max(0,i[0]-900):i[-1]+2400]
for n,w,t,s in L:
    v,p=V[w];a=make(t,v,p,s);a=a/np.abs(a).max()*.8;sf.write(f'{E}/vo/{n}.wav',a,48000);print(n,round(len(a)/48000,2),t)
# the whole town shouts together
R=np.random.default_rng(3);b=np.zeros(48000*4);m=0
for v,p in[('af_bella',1.1),('bm_george',.94),('am_michael',1.0),('af_sarah',1.05),('bf_emma',.97),('am_eric',1.08),('bm_lewis',.9),('af_nova',1.2)]:
    a=make("Good morning, Dob!",v,p,.98);a=a/np.sqrt((a**2).mean());o=int(R.uniform(0,.09)*48000);b[o:o+len(a)]+=a;m=max(m,o+len(a))
b=b[:m];b=b/np.abs(b).max()*.85;sf.write(f'{E}/vo/g2.wav',b,48000);print('g2',round(m/48000,2))
