import os;E=os.environ['EP_DIR']
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from fractions import Fraction
k=Kokoro('models/kokoro-v1.0.onnx','models/voices-v1.0.bin')
V={'mira':('af_heart',1.03),'leo':('af_jessica',1.13),'sys':('bf_emma',0.93)}
V['keeper']=('af_heart',.93)
L=[('k1','mira',"Every miracle has a price.",.9),('k2','mira',"And ours... just came to collect.",.9),
('p1','leo',"Mira... I can't feel my hands.",.9),('p2','mira',"No... not again!",.95),('s1','sys',"One life was returned. One life is owed.",.98),
('q1','leo',"Let me go. You already gave me everything.",.9),('q2','mira',"I lost you once. Never again.",.9),
('r1','mira',"Who are you?",.95),('r2','keeper',"I'm you... the one who said no.",.9),('r3','keeper',"And I lost him... forever.",.86),
('t1','leo',"Then take this. So you'll always have me.",.9),('t2','keeper',"Thank you... little brother.",.84),
('s2','sys',"Debt paid.",.9),('u1','mira',"Race you home?",1.0),('u2','leo',"You always lose!",1.0)]
for n,w,t,s in L:
    v,p=V[w]; a,sr=k.create(t.replace('Mira','Meera'),voice=v,speed=s/p,lang='en-us')
    f=Fraction(1/p).limit_denominator(50); a=resample_poly(a,f.numerator,f.denominator)
    a=resample_poly(a,2,1)
    i=np.where(np.abs(a)>.012)[0]; a=a[max(0,i[0]-900):i[-1]+2400]
    a=a/np.abs(a).max()*.8; sf.write(f'{E}/vo/{n}.wav',a,48000)
    # f0 estimate
    x=a[::6]; f0=[]
    for j in range(0,len(x)-400,200):
        w_=x[j:j+400]
        if np.std(w_)<.05: continue
        c=np.correlate(w_,w_,'full')[399:]; q=c[20:80].argmax()+20
        if c[q]>.5*c[0]: f0.append(8000/q)
    print(n,round(len(a)/48000,2),'f0',int(np.median(f0)) if f0 else 0)
