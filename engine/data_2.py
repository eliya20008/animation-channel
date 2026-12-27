import json,soundfile as sf,numpy as np
S={'n1':(.9,'leo',"My sister gave up|every memory of me,|to bring me back to life."),'n2':(4.5,'leo',"Tonight…|I'm giving them back."),
'a1':(7.7,'mira',"Is this right?"),'a2':(8.9,'leo',"That's a potato."),'a3':(11.3,'mira',"Was I ever good at this?"),'a4':(13.0,'leo',"You were the best."),'a5':(14.7,'mira',"I wish I could remember."),
's1':(18.0,'sys',"Her memories will return.|Yours will be erased."),'s2':(21.0,'sys',"Do you accept?"),'b1':(23.3,'leo',"Then she'll remember…|for both of us."),
'c1':(27.5,'mira',"Leo, STOP!"),'c2':(30.0,'leo',"You deserve your|memories back!"),'c3':(33.8,'mira',"I don't need the old ones.|I need you."),'s3':(39.0,'sys',"Error.|One memory. Two hearts."),
'd1':(48.0,'mira',"You still fold|the wings wrong… dummy."),'d2':(51.0,'leo',"You… remember me?"),'d3':(53.0,'mira',"I promised, didn't I?"),'s4':(57.5,'sys',"The price is still unpaid.")}
env={'mira':np.zeros(1802),'leo':np.zeros(1802)};cap=[]
for n,(t,w,x) in S.items():
    a,sr=sf.read(f'vo2/{n}.wav');d=len(a)/sr;p=x.split('|');tot=sum(map(len,p));c=t
    for i,q in enumerate(p):
        e=c+d*len(q)/tot;cap.append(dict(a=round(c,2),b=round(e+((.08 if n=='m6b' else .25) if i==len(p)-1 else 0),2),w=w,t=q));c=e
    if w in env:
        for f in range(int(t*30),int((t+d)*30)+1):
            i=int((f/30-t)*sr);s=a[max(0,i-900):max(1,i+900)]
            if len(s): env[w][f]=max(env[w][f],min(1,np.sqrt((s**2).mean())*5))
json.dump({'env':{k:[round(float(v),2) for v in e] for k,e in env.items()},'cap':cap},open('data2.json','w'))
json.dump({k:v[0] for k,v in S.items()},open('times2.json','w'))
