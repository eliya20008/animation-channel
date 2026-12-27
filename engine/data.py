import json,soundfile as sf,numpy as np
S={'m1a':(1.0,'mira',"In this world, you can bring|someone back|from the dead."),'m1b':(4.05,'mira',"But it costs every memory|you have of them."),
'l2':(9.75,'leo',"Promise you'll never|forget me?"),'m2a':(12.0,'mira',"You're my little brother, dummy."),'m2b':(13.5,'mira',"How could I?"),
's3a':(17.1,'sys',"All memories of Leo will be permanently erased."),'s3b':(19.85,'sys',"Do you accept?"),'m3':(22.4,'mira',"I'd rather have him alive|than remember him."),
's4':(31.9,'sys',"Memory deletion complete."),'l5a':(37.55,'leo',"MIRA!"),'l5b':(38.35,'leo',"I missed you so much!"),
'm5a':(41.2,'mira',"I'm sorry…"),'m5b':(42.35,'mira',"do I know you?"),'m6a':(50.45,'mira',"That's beautiful."),'m6b':(51.65,'mira',"Can you teach me|how to make one?"),
'l6a':(53.55,'leo',"Of course…"),'l6b':(54.65,'leo',"you taught me first.")}
env={'mira':np.zeros(1802),'leo':np.zeros(1802)};cap=[]
for n,(t,w,x) in S.items():
    a,sr=sf.read(f'vo/{n}.wav');d=len(a)/sr;p=x.split('|');tot=sum(map(len,p));c=t
    for i,q in enumerate(p):
        e=c+d*len(q)/tot;cap.append(dict(a=round(c,2),b=round(e+((.08 if n=='m6b' else .25) if i==len(p)-1 else 0),2),w=w,t=q));c=e
    if w in env:
        for f in range(int(t*30),int((t+d)*30)+1):
            i=int((f/30-t)*sr);s=a[max(0,i-900):max(1,i+900)]
            if len(s): env[w][f]=max(env[w][f],min(1,np.sqrt((s**2).mean())*5))
json.dump({'env':{k:[round(float(v),2) for v in e] for k,e in env.items()},'cap':cap},open('data.json','w'))
json.dump({k:v[0] for k,v in S.items()},open('times.json','w'))
