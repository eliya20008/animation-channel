import os;E=os.environ['EP_DIR']
import json,soundfile as sf,numpy as np
S={'k1':(.6,'mira',"Every miracle|has a price."),'k2':(3.2,'mira',"And ours…|just came to collect."),'p1':(7.9,'leo',"Mira…|I can't feel my hands."),'p2':(11.1,'mira',"No… not again!"),'s1':(14.0,'sys',"One life was returned.|One life is owed."),
'q1':(19.2,'leo',"Let me go.|You already gave me|everything."),'q2':(23.4,'mira',"I lost you once.|Never again."),'r1':(31.1,'mira',"Who are you?"),'r2':(32.7,'keeper',"I'm you…|the one who said no."),'r3':(36.3,'keeper',"And I lost him… forever."),
't1':(41.0,'leo',"Then take this.|So you'll always have me."),'t2':(47.0,'keeper',"Thank you… little brother."),'s2':(50.4,'sys',"Debt paid."),'u1':(53.7,'mira',"Race you home?"),'u2':(55.0,'leo',"You always lose!")}
env={'mira':np.zeros(1802),'leo':np.zeros(1802),'keeper':np.zeros(1802)};cap=[]
for n,(t,w,x) in S.items():
    a,sr=sf.read(f'{E}/vo/{n}.wav');d=len(a)/sr;p=x.split('|');tot=sum(map(len,p));c=t
    for i,q in enumerate(p):
        e=c+d*len(q)/tot;cap.append(dict(a=round(c,2),b=round(e+((.08 if n=='m6b' else .25) if i==len(p)-1 else 0),2),w=w,t=q));c=e
    if w in env:
        for f in range(int(t*30),int((t+d)*30)+1):
            i=int((f/30-t)*sr);s=a[max(0,i-900):max(1,i+900)]
            if len(s): env[w][f]=max(env[w][f],min(1,np.sqrt((s**2).mean())*5))
json.dump({'env':{k:[round(float(v),2) for v in e] for k,e in env.items()},'cap':cap},open(E+'/data.json','w'))
json.dump({k:v[0] for k,v in S.items()},open(E+'/times.json','w'))
