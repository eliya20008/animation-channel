import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from fractions import Fraction
k=Kokoro('models/kokoro-v1.0.onnx','models/voices-v1.0.bin')
V={'mira':('af_heart',1.03),'leo':('af_jessica',1.13),'sys':('bf_emma',0.93)}
L=[('m2b','mira',"How could I?",.8)]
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
