import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from fractions import Fraction
k=Kokoro('models/kokoro-v1.0.onnx','models/voices-v1.0.bin')
V={'mira':('af_heart',1.03),'leo':('af_jessica',1.13),'sys':('bf_emma',0.93)}
L=[('m1a','mira',"In this world, you can bring someone back from the dead.",.95),
('m1b','mira',"But it costs every memory you have of them.",.88),
('l2','leo',"Promise you'll never forget me?",.95),
('m2a','mira',"You're my little brother, dummy!",1.0),('m2b','mira',"How could I?",.92),
('s3a','sys',"All memories of Leo will be permanently erased.",1.08),('s3b','sys',"Do you accept?",1.0),
('m3','mira',"I'd rather have him alive... than remember him.",.88),
('s4','sys',"Memory deletion complete.",.95),
('l5a','leo',"Meera!",1.0),('l5b','leo',"I missed you so much!",1.0),
('m5a','mira',"I'm sorry...",.85),('m5b','mira',"Do I know you?",.85),
('m6a','mira',"That's beautiful.",.88),('m6b','mira',"Can you teach me how to make one?",.95),
('l6a','leo',"Of course...",.82),('l6b','leo',"You taught me first.",.82)]
for n,w,t,s in L:
    v,p=V[w]; a,sr=k.create(t.replace('Mira','Meera'),voice=v,speed=s/p,lang='en-us')
    f=Fraction(1/p).limit_denominator(50); a=resample_poly(a,f.numerator,f.denominator)
    a=resample_poly(a,2,1)
    i=np.where(np.abs(a)>.012)[0]; a=a[max(0,i[0]-900):i[-1]+2400]
    a=a/np.abs(a).max()*.8; sf.write(f'vo/{n}.wav',a,48000)
    # f0 estimate
    x=a[::6]; f0=[]
    for j in range(0,len(x)-400,200):
        w_=x[j:j+400]
        if np.std(w_)<.05: continue
        c=np.correlate(w_,w_,'full')[399:]; q=c[20:80].argmax()+20
        if c[q]>.5*c[0]: f0.append(8000/q)
    print(n,round(len(a)/48000,2),'f0',int(np.median(f0)) if f0 else 0)
