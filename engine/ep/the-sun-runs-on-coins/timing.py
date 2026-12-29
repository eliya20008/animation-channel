import os;E=os.environ['EP_DIR']
import json,soundfile as sf,numpy as np
S={'a1':(.25,'posy',"In our town, sunrise|costs one gold coin."),'a2':(5.15,'posy',"My job? Pay the sun.|On time."),
'b1':(8.5,'mayor',"Posy… that was|the last one."),'b2':(11.5,'posy',"So the next day…|there was no next day."),'b3':(15.0,'mayor',"Nobody panic!"),
'c1':(18.0,'posy',"A hundred years of coins|went into that machine."),'c2':(20.95,'posy',"So who was taking them?"),'c3':(23.0,'posy',"I climbed in|to catch a thief."),
'd1':(28.6,'posy',"But every coin|was still there."),'d2':(31.3,'posy',"And so was… he?"),'e1':(37.95,'dob',"Is it morning already?!"),
'f1':(43.0,'posy',"Wait. You never spent|our gold?"),'f2':(45.25,'dob',"Gold? I just need|the ding!"),'f3':(47.15,'posy',"We paid a fortune…|for an alarm clock."),
'g1':(50.4,'posy',"So we took our coins back.|Now sunrise costs|one good morning."),'g2':(54.85,'crowd',"GOOD MORNING, DOB!"),'g3':(57.4,'dob',"Five more minutes…")}
# narration over pictures: no lip sync
NAR={'a2','b2','c1','c2','c3','d1','d2','g1'}
env={k:np.zeros(1802) for k in('posy','mayor','dob','crowd')};cap=[]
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
