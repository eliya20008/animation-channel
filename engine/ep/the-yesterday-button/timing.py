import os;E=os.environ['EP_DIR']
import json,soundfile as sf,numpy as np
S={'a1':(.2,'nilo',"Our elevator has|a button for yesterday."),'a2':(3.05,'nilo',"Rule one:|never press it."),
'b1':(5.05,'nilo',"Then, on my first day,|I met the boss's|favorite vase."),'b2':(10.65,'nilo',"So… I pressed it."),
'c1':(14.6,'nilo',"Yesterday!|The vase was fine.|All I had to do was hold it."),'c2':(18.45,'n2',"DON'T TOUCH IT!"),
'd1':(20.9,'nilo',"So we both went back."),'d2':(22.95,'n3',"DON'T LISTEN TO HIM!"),
'e1':(27.75,'nilo',"By midnight,|there were six of me."),'e2':(30.0,'nilo',"And zero vases."),
'f1':(32.1,'nilo',"Wait.|Nobody else ever broke it."),'f2':(34.6,'nilo',"It was always me…|trying to fix it."),
'g1':(40.3,'nilo',"Madam Orla?|I broke your vase. I'm sorry."),'g2':(43.5,'crowd',"ME TOO!"),
'h1':(45.45,'orla',"Every new bellhop|breaks that vase."),'h2':(48.75,'orla',"You are the first one|to say sorry."),
'i1':(51.2,'nilo',"So I got the job.|All six of me."),'i2':(53.85,'nilo',"And nobody ever touched|that button again."),'i3':(57.45,'crowd',"IT WAS HIM!")}
NAR={'b1','c1','d1','e1','e2','i1'}
env={k:np.zeros(1802) for k in('nilo','n2','n3','orla','crowd')};cap=[]
for n,(t,w,x) in S.items():
    a,sr=sf.read(f'{E}/vo/{n}.wav');d=len(a)/sr;p=x.split('|');tot=sum(map(len,p));c=t
    for i,q in enumerate(p):
        e=c+d*len(q)/tot;cap.append(dict(a=round(c,2),b=round(e+(.25 if i==len(p)-1 else 0),2),w=w,t=q));c=e
    if n in NAR:continue
    for f in range(int(t*30),int((t+d)*30)+1):
        i=int((f/30-t)*sr);s=a[max(0,i-900):max(1,i+900)]
        if len(s):env[w][f]=max(env[w][f],min(1,np.sqrt((s**2).mean())*5))
json.dump({'env':{k:[round(float(v),2) for v in e] for k,e in env.items()},'cap':cap},open(E+'/data.json','w'))
json.dump({k:v[0] for k,v in S.items()},open(E+'/times.json','w'))
