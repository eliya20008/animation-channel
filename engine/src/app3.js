import * as F from './main3.js';
import {Output,Mp4OutputFormat,BufferTarget,CanvasSource,EncodedAudioPacketSource,Input,ALL_FORMATS,BufferSource,EncodedPacketSink,canEncodeVideo} from 'mediabunny';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),D=window.DATA;
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));const audio=bytes(D.audio);F.CAP.push(...D.cap);
const cv=$('c');let busy=false,playing=null;const say=s=>$('msg').textContent=s;
const tick=()=>new Promise(r=>{const m=new MessageChannel();m.port1.onmessage=r;m.port2.postMessage(0)});
async function boot(){await Promise.all([document.fonts.load('600 50px Fredoka'),document.fonts.load('700 50px Fredoka')]);
  const ss=+(q.get('ss')||1.5);const i=F.init(cv,ss,D.env);const n=i.gpu.replace(/^ANGLE \([^,]*, ?/,'').replace(/ ?\(0x.*$/,'').replace(/ Direct3D.*$/,'');$('gpu').textContent=n;
  const good=/nvidia|geforce|rtx|radeon rx/i.test(i.gpu);$('gpu').className=good?'ok':'warn';if(!good)$('hint').hidden=false;F.renderAt(+(q.get('t')||4.6));$('go').disabled=$('play').disabled=false;say('מוכן');window.READY=true}
async function make(){if(busy)return;stop();busy=true;$('go').disabled=$('play').disabled=true;const t0=performance.now();
  try{const o={codec:'avc',bitrate:+(q.get('br')||16e6),keyFrameInterval:2};let hw='prefer-hardware';if(!await canEncodeVideo('avc',{width:F.W,height:F.H,bitrate:o.bitrate,hardwareAcceleration:hw}))hw='no-preference';
    if(!await canEncodeVideo('avc',{width:F.W,height:F.H,bitrate:o.bitrate,hardwareAcceleration:hw}))throw Error('הדפדפן הזה לא יודע לקודד H.264. פתח את הקובץ ב-Chrome או ב-Edge.');
    const target=new BufferTarget(),out=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target});const vs=new CanvasSource(cv,{...o,hardwareAcceleration:hw}),as=new EncodedAudioPacketSource('aac');
    out.addVideoTrack(vs,{frameRate:30});out.addAudioTrack(as);await out.start();
    const inp=new Input({formats:ALL_FORMATS,source:new BufferSource(audio)}),at=await inp.getPrimaryAudioTrack(),sink=new EncodedPacketSink(at),dc=await at.getDecoderConfig();
    const it=sink.packets()[Symbol.asyncIterator]();let p=(await it.next()).value,first=true;const N=Math.round((+(q.get('end')||F.DUR))*30);
    for(let f=0;f<N;f++){const t=f/30;while(p&&p.timestamp<=t+.5&&p.timestamp<N/30){if(p.timestamp>=0){await as.add(p,first?{decoderConfig:dc}:undefined);first=false}p=(await it.next()).value}
      F.renderAt(t);await vs.add(t,1/30);window.PROG=f;
      if(f%5===0){const k=(f+1)/N,el=(performance.now()-t0)/1000,left=Math.round(el/k-el);$('bar').style.width=k*100+'%';say(f<15?'מתחיל…':`${Math.round(k*100)}% · נשארו בערך ${left>90?Math.round(left/60)+' דקות':left+' שניות'}`);await tick()}}
    await out.finalize();const blob=new Blob([target.buffer],{type:'video/mp4'});window.RESULT=blob;const a=$('save');a.href=URL.createObjectURL(blob);a.download='The Last Memory 3.mp4';a.hidden=false;a.click();$('bar').style.width='100%';say(`הסרטון נשמר בתיקיית ההורדות (${(blob.size/1048576).toFixed(0)}MB). אם לא ירד, לחץ על "שמור שוב".`)
  }catch(e){window.FAIL=String(e&&e.stack||e);say('משהו נתקע: '+(e.message||e))}busy=false;$('go').disabled=$('play').disabled=false}
function stop(){if(playing){playing.pause();playing=null;$('play').textContent='נגן תצוגה מקדימה'}}
function play(){if(playing)return stop();const a=new Audio(URL.createObjectURL(new Blob([audio],{type:'audio/mp4'})));playing=a;$('play').textContent='עצור';a.onended=stop;a.play();(function l(){if(playing!==a)return;F.renderAt(Math.min(59.99,a.currentTime));requestAnimationFrame(l)})()}
$('go').onclick=make;$('play').onclick=play;window.make=make;boot().catch(e=>{window.FAIL=String(e.stack||e);say('לא הצלחתי להפעיל תלת מימד בדפדפן: '+e.message)});
