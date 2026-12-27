import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
from fractions import Fraction
k=Kokoro('models/kokoro-v1.0.onnx','models/voices-v1.0.bin')
V={'mira':('af_heart',1.03),'leo':('af_jessica',1.13),'sys':('bf_emma',0.93)}
L=[('n1','leo',"My sister gave up every memory of me, to bring me back to life.",.98),('n2','leo',"Tonight... I'm giving them back.",.9),
('a1','mira',"Is this right?",.95),('a2','leo',"That's a potato.",.95),('a3','mira',"Was I ever good at this?",.92),('a4','leo',"You were the best.",.88),('a5','mira',"I wish I could remember.",.85),
('s1','sys',"Her memories will return. Yours will be erased.",1.05),('s2','sys',"Do you accept?",1.0),('b1','leo',"Then she'll remember... for both of us.",.86),
('c1','mira',"Leo, stop!",1.0),('c2','leo',"You deserve your memories back!",.98),('c3','mira',"I don't need the old ones. I need you.",.88),
('s3','sys',"Error. One memory. Two hearts.",.98),
('d1','mira',"You still fold the wings wrong... dummy.",.86),('d2','leo',"You... remember me?",.85),('d3','mira',"I promised, didn't I?",.86),('s4','sys',"The price is still unpaid.",.88)]
for n,w,t,s in L:
    v,p=V[w]; a,sr=k.create(t.replace('Mira','Meera'),voice=v,speed=s/p,lang='en-us')
    f=Fraction(1/p).limit_denominator(50); a=resample_poly(a,f.numerator,f.denominator)
    a=resample_poly(a,2,1)
    i=np.where(np.abs(a)>.012)[0]; a=a[max(0,i[0]-900):i[-1]+2400]
    a=a/np.abs(a).max()*.8; sf.write(f'vo2/{n}.wav',a,48000)
    # f0 estimate
    x=a[::6]; f0=[]
    for j in range(0,len(x)-400,200):
        w_=x[j:j+400]
        if np.std(w_)<.05: continue
        c=np.correlate(w_,w_,'full')[399:]; q=c[20:80].argmax()+20
        if c[q]>.5*c[0]: f0.append(8000/q)
    print(n,round(len(a)/48000,2),'f0',int(np.median(f0)) if f0 else 0)
