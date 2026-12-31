import * as THREE from 'three';
import {V,mat,box,ball,Character} from '../../src/rig.js';
const at=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
const sh=m=>{m.castShadow=m.receiveShadow=true;return m};
const cap=(r,l,m)=>sh(new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,16),m));
const cyl=(a,b,h,m,n=30)=>sh(new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n),m));
const tor=(R,r,m,n=36,a=Math.PI*2)=>sh(new THREE.Mesh(new THREE.TorusGeometry(R,r,10,n,a),m));
const lathe=(p,m,n=40)=>sh(new THREE.Mesh(new THREE.LatheGeometry(p.map(([x,y])=>new THREE.Vector2(x,y)),n),m));
const FACE=()=>({open:1,browY:0,browA:0,smile:.3,mouth:0,gx:0,gy:0,small:0,sweat:0,happy:0});
// own face style: big round cartoon eyes that almost touch, plain black pupils, short floating brows
function drawFace(o){const c=o.fx,f=o.face,s0=o.st;c.clearRect(0,0,640,512);c.lineCap=c.lineJoin='round';
  if(s0.freck){c.fillStyle='rgba(170,80,40,.5)';for(const s of[-1,1])for(const[a,b]of[[150,322],[178,306],[190,336]]){c.beginPath();c.arc(320+s*a,b,6,0,7);c.fill()}}
  for(const s of[-1,1]){const g=c.createRadialGradient(320+s*178,330,4,320+s*178,330,62);g.addColorStop(0,s0.blush);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(320+s*178-64,266,128,128)}
  for(const s of[-1,1]){const w=s0.ew,x=320+s*(w+5),y=214,h=s0.eh*Math.max(.03,f.open);
    if(f.open<.14){c.strokeStyle=s0.ink;c.lineWidth=14;c.beginPath();c.moveTo(x-w*.8,y+8);c.quadraticCurveTo(x,y+(f.happy?-38:36),x+w*.8,y+8);c.stroke()}
    else{c.save();c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle='#fffdf6';c.fill();c.clip();const k=1-.5*f.small,ix=x+f.gx*32-s*9,iy=y+f.gy*36;
      c.fillStyle='#15100f';c.beginPath();c.ellipse(ix,iy,29*k,36*k,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ix+10*k,iy-14*k,10*k,0,7);c.fill();
      if(s0.lid){c.fillStyle=s0.lid;c.fillRect(x-w,y-s0.eh,w*2,s0.eh*(.42-.3*f.browY))}c.restore();
      c.strokeStyle=s0.ink;c.lineWidth=9;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.stroke()}
    const by=98-f.browY*32;c.strokeStyle=s0.brow;c.lineWidth=s0.bw;c.beginPath();c.moveTo(x-s*30,by-f.browA*30);c.lineTo(x+s*36,by+f.browA*22+4);c.stroke()}
  if(f.sweat>0){c.fillStyle='rgba(170,225,255,.95)';for(const[x,y]of[[118,150],[540,190]]){const q=y+((f.sweat*90)%70);c.beginPath();c.moveTo(x,q-26);c.quadraticCurveTo(x+18,q+4,x,q+12);c.quadraticCurveTo(x-18,q+4,x,q-26);c.fill()}}
  const mx=320,my=s0.my,w=s0.mw+f.smile*22-f.mouth*8,sm=f.smile*34,m=f.mouth;
  if(m>.07){c.beginPath();c.moveTo(mx-w,my-sm*.5);c.quadraticCurveTo(mx,my-sm*.1-m*14,mx+w,my-sm*.5);c.bezierCurveTo(mx+w*.85,my+m*90+sm*.4,mx-w*.85,my+m*90+sm*.4,mx-w,my-sm*.5);c.closePath();c.fillStyle='#50151c';c.fill();c.strokeStyle=s0.lip||s0.ink;c.lineWidth=s0.lip?26:18;c.stroke();c.save();c.clip();c.fillStyle='#f07f78';c.beginPath();c.ellipse(mx,my+m*72+16,w*.6,26,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(mx-w*.7,my-sm*.5-14,w*1.4,24+m*6);c.restore()}
  else{c.strokeStyle=s0.lip||s0.ink;c.lineWidth=s0.lip?18:12;c.beginPath();c.moveTo(mx-w,my-sm*.5);c.quadraticCurveTo(mx,my+sm*.9,mx+w,my-sm*.5);c.stroke()}
  if(s0.plaster){c.save();c.translate(196,66);c.rotate(-.5);c.fillStyle='#f6d3a6';c.beginPath();c.roundRect(-52,-19,104,38,18);c.fill();c.fillStyle='#e5b67e';c.fillRect(-18,-19,36,38);c.restore()}
  if(s0.smudge){c.strokeStyle='rgba(70,60,70,.45)';c.lineWidth=12;for(let i=0;i<3;i++){c.beginPath();c.moveTo(470+i*22,322+i*4);c.lineTo(500+i*22,370+i*4);c.stroke()}}
  o.ft.needsUpdate=true}
class Base{
  arm(n,rx,rz,el){Character.prototype.arm.call(this,n,rx,rz,el)}
  reach(...a){Character.prototype.reach.apply(this,a)}
  hand(n){this.root.updateWorldMatrix(true,true);return this.arms[n].l.localToWorld(V(0,-.8,.04))}
  life(t){const o=this.o;this.torso.rotation.x+=Math.sin(t*1.9+o)*.013;this.torso.scale.y=1+Math.sin(t*1.9+o)*.008;const b=(t*.27+o*.37)%1;if(b<.04&&this.face.open>.2)this.face.open*=Math.abs(b/.04*2-1);this.extra&&this.extra(t);drawFace(this)}
  mkFace(H,r,sx,sy,sz){this.fc=document.createElement('canvas');this.fc.width=640;this.fc.height=512;this.fx=this.fc.getContext('2d');this.ft=new THREE.CanvasTexture(this.fc);this.ft.colorSpace=THREE.SRGBColorSpace;this.ft.anisotropy=8;
    const m=new THREE.Mesh(new THREE.SphereGeometry(r*1.008,40,30,Math.PI/2-.95,1.9,.8,1.5),new THREE.MeshStandardMaterial({map:this.ft,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));m.scale.set(sx,sy,sz);m.receiveShadow=true;H.add(m)}
  mkArm(T,sx,sy,r,up,hand,cuff){this.arms={};for(const[n,s]of[['R',-1],['L',1]]){const a=new THREE.Group();a.position.set(s*sx,sy,0);T.add(a);a.add(at(cap(r,.62,up),0,-.34,0));const e=new THREE.Group();e.position.y=-.72;a.add(e);e.add(at(cap(r*.92,.4,up),0,-.24,0));
    e.add(at(cyl(r*1.18,r*1.18,.16,cuff,20),0,-.5,0));e.add(at(ball(r*1.22,hand,1,1.1,.85),0,-.74,0));e.add(at(ball(r*.52,hand,.9,1.5,.9),-s*r,-.68,.08,0,0,-s*.5));this.arms[n]={u:a,l:e,s}}}
  mkLeg(x,m,shoe,r=.22){this.legs={};for(const[n,s]of[['R',-1],['L',1]]){const l=new THREE.Group();l.position.set(s*x,0,0);this.hips.add(l);l.add(at(cap(r,.66,m),0,-.4,0));const k=new THREE.Group();k.position.y=-.84;l.add(k);k.add(at(cap(r*.88,.6,m),0,-.36,0));k.add(at(ball(.29,shoe,.95,.6,1.6),0,-.83,.16));this.legs[n]={u:l,l:k,s}}}
  walk(ph,amp=1){for(const[n,o]of[['R',0],['L',Math.PI]]){const s=Math.sin(ph+o);this.legs[n].u.rotation.x=-s*.75*amp;this.legs[n].l.rotation.x=Math.max(0,Math.cos(ph+o))*1.1*amp+.06*amp;this.arm(n,Math.sin(ph+o)*.75*amp,.16,.5*amp)}this.hips.position.y=this.HY+(Math.abs(Math.cos(ph))*.14-.05)*amp}
  reset(){this.hips.position.set(0,this.HY,0);this.hips.rotation.set(0,0,0);this.torso.rotation.set(0,0,0);this.neck.rotation.set(0,0,0);for(const n of'RL'){this.arm(n,.04,.14,.18);if(this.legs){this.legs[n].u.rotation.set(0,0,0);this.legs[n].l.rotation.set(0,0,0)}}this.face=Object.assign(this.face||{},FACE())}
}
// Nilo the bellhop: lanky, big ears, copper cowlick, teal tailcoat, mustard trousers, and a real bell on his cap
export class Nilo extends Base{
  constructor(i,brass){super();this.o=i*1.37;this.HY=1.84;const mess=i;const skin=mat(0xd9996a,{roughness:.62}),coat=mat(0x17807f,{roughness:.8}),coatD=mat(0x0e5f61,{roughness:.8}),cream=mat(0xfff1d6,{roughness:.8}),must=mat(0xe0a02c,{roughness:.88}),coral=mat(0xf2614f,{roughness:.75}),hair=mat(0x33203a,{roughness:.8}),lid=mat(0x24497f,{roughness:.8}),shoe=mat(0x3b2430,{roughness:.4});
    this.root=new THREE.Group();this.hips=new THREE.Group();this.root.add(this.hips);const T=this.torso=new THREE.Group();this.hips.add(T);
    T.add(lathe([[0,-.12],[.5,-.1],[.55,.2],[.54,.35]],must));T.add(lathe([[.5,.2],[.6,.22],[.58,.6],[.63,1.1],[.52,1.42],[.28,1.56],[0,1.58]],coat));T.add(at(tor(.595,.045,cream),0,.24,0,Math.PI/2));
    for(const s of[-1,1]){T.add(at(box(.34,.95,.08,coatD,.04),s*.24,-.12,-.52,.14,0,s*.07));for(let k=0;k<3;k++)T.add(at(ball(.07,brass,1,1,.6),s*.2,.5+k*.29,.575+k*.012));T.add(at(ball(.27,cream,1.05,.35,.85),s*.6,1.44,0,0,0,-s*.35));T.add(at(ball(.2,coral,1.15,.8,.5),s*.19,1.5,.42,0,s*.25,s*.15+(mess>1?.35:0)))}
    T.add(at(ball(.1,coral),0,1.5,.47));T.add(at(box(.42,.17,.05,brass,.04),-.02,.36,.6));
    const nk=this.neck=new THREE.Group();nk.position.y=1.52;T.add(nk);nk.add(at(cyl(.2,.22,.3,skin,18),0,.08,0));const H=this.head=new THREE.Group();H.position.y=1.0;nk.add(H);
    H.add(ball(.86,skin,.98,1.08,.96));this.st={ink:'#2a1512',brow:'#2c1a30',bw:20,ew:62,eh:80,my:392,mw:56,blush:'rgba(240,95,70,.34)',freck:1,plaster:mess>=2&&mess!==4,smudge:mess===1||mess>=4};this.mkFace(H,.86,.98,1.08,.96);
    H.add(at(ball(.15,mat(0xc9774c,{roughness:.55}),1,.9,1.1),0,-.13,.87));for(const s of[-1,1]){H.add(at(ball(.3,skin,.42,1,.8),s*.92,.02,-.04,0,-s*.35,-s*.15));H.add(at(ball(.17,mat(0xbf7048),.4,1,.7),s*.99,.02,.03,0,-s*.35,-s*.15))}
    const hc=sh(new THREE.Mesh(new THREE.SphereGeometry(.89,36,18,0,Math.PI*2,0,Math.PI*.5),hair));hc.scale.set(1.0,1.06,1);H.add(at(hc,0,.1,-.07,-.5));H.add(at(ball(.8,hair,1.02,.95,.82),0,-.02,-.22));
    this.lick=new THREE.Group();at(this.lick,.05,.66,.58);H.add(this.lick);[[-.62,-.14,.19],[-.42,-.02,.23],[-.16,.04,.25],[.12,.05,.25],[.38,-.03,.22],[-.3,.17,.2],[.02,.22,.2],[.27,.17,.19]].forEach(([x,y,r])=>this.lick.add(at(ball(r,hair,1.1,.8,.85),x,y,.05-x*x*.5)));
    for(let k=0;k<mess*2;k++){const a=k*2.1+i;H.add(at(cap(.05,.3,hair),Math.cos(a)*.75,.52+.1*Math.sin(k*3),Math.sin(a)*.5-.3,Math.sin(a)*.9,0,-Math.cos(a)*1.0))}
    const c=this.cap=new THREE.Group();at(c,-.12,.88,-.12,-.12,0,.2+(mess%2?-1:1)*mess*.05);H.add(c);c.add(at(ball(.62,lid,1.08,.42,1),0,.12,0));c.add(at(cyl(.6,.62,.16,coral),0,-.02,0));c.add(at(tor(.62,.035,brass),0,-.09,0,Math.PI/2));this.bell=new THREE.Group();this.bell.position.set(0,.36,0);c.add(this.bell);this.bell.scale.setScalar(1.25);this.bell.add(at(lathe([[.2,0],[.24,0],[.17,.08],[.15,.2],[.09,.29],[0,.3]],mat(0xffc93c,{roughness:.35,emissive:0x6a4200,emissiveIntensity:.5}),24),0,0,0));this.bell.add(at(ball(.05,brass),0,.0,0));
    if(mess===3||mess===5){for(let k=0;k<5;k++)c.add(at(ball(.09,mat(0xffd9e0),1,.4,1),.35+Math.cos(k*1.257)*.12,.27,.25+Math.sin(k*1.257)*.12));c.add(at(ball(.07,mat(0xffc83a)),.35,.31,.25))}
    this.mkArm(T,.66,1.3,.17,coat,cream,brass);this.mkLeg(.26,must,shoe);this.jig=1;this.root.scale.setScalar(.9);this.reset()}
  extra(t){this.bell.rotation.z=Math.sin(t*13+this.o)*.09*this.jig;this.lick.rotation.z=Math.sin(t*3.1+this.o)*.05}
}
// Madam Orla: very tall, silver swirl of hair, round spectacles, midnight-blue gown with a gold hem
export class Orla extends Base{
  constructor(brass){super();this.o=2.2;this.HY=2.35;const skin=mat(0x8d5638,{roughness:.6}),gown=mat(0x2c3a86,{roughness:.6}),gownD=mat(0x1f2a66,{roughness:.6}),silver=mat(0xcfc3e6,{roughness:.55}),silverD=mat(0xb3a4d3,{roughness:.55}),pearl=mat(0xfff6ea,{roughness:.25}),glove=mat(0xfff3dc,{roughness:.8});
    this.root=new THREE.Group();this.hips=new THREE.Group();this.root.add(this.hips);const T=this.torso=new THREE.Group();this.hips.add(T);
    this.hips.add(lathe([[1.28,-2.3],[1.22,-1.9],[.98,-1.2],[.7,-.4],[.56,.1],[.5,.2]],gown,48));this.hips.add(at(tor(1.27,.07,brass,48),0,-2.22,0,Math.PI/2));for(let i=0;i<16;i++){const a=i/16*6.283;this.hips.add(at(cap(.055,1.75,gownD),Math.sin(a)*.98,-1.25,Math.cos(a)*.98,-Math.cos(a)*.3,0,Math.sin(a)*.3))}
    T.add(lathe([[.5,.05],[.54,.4],[.62,.95],[.55,1.35],[.3,1.62],[0,1.64]],gown));T.add(at(tor(.53,.06,brass),0,.12,0,Math.PI/2));
    for(let i=0;i<17;i++){const a=-1.3+i/16*2.6;T.add(at(ball(.075,pearl),Math.sin(a)*.42,1.5-Math.cos(a)*.24,.34+Math.cos(a)*.26))}for(const s of[-1,1])T.add(at(ball(.3,gownD,1,.9,.9),s*.62,1.32,0));
    const nk=this.neck=new THREE.Group();nk.position.y=1.6;T.add(nk);nk.add(at(cyl(.18,.22,.5,skin,18),0,.15,0));const H=this.head=new THREE.Group();H.position.y=1.12;nk.add(H);
    H.add(ball(.8,skin,.9,1.18,.94));this.st={ink:'#1d0f12',brow:'#d9cdf0',bw:17,ew:60,eh:64,my:402,mw:50,lip:'#ff5468',blush:'rgba(220,70,70,.3)',lid:'#9b6bb0'};this.mkFace(H,.8,.9,1.18,.94);H.add(at(ball(.13,skin,.8,1.4,1.3),0,-.12,.78));
    for(const s of[-1,1]){H.add(at(tor(.225,.035,brass),s*.215,.1,.86,0,s*.16));H.add(at(ball(.085,pearl),s*.74,-.3,.05));H.add(at(ball(.17,skin,.5,1,.7),s*.73,-.02,0))}H.add(at(box(.06,.04,.04,brass,.01),0,.15,.9));
    const hc=sh(new THREE.Mesh(new THREE.SphereGeometry(.86,36,18,0,6.284,0,Math.PI*.5),silver));hc.scale.set(.95,1.06,1);H.add(at(hc,0,.24,-.1,-.42));H.add(at(ball(.76,silver,.98,1.1,.8),0,.05,-.25));
    this.hv=new THREE.Group();at(this.hv,0,.85,-.2,-.12);H.add(this.hv);[[.52,.24,0],[.6,.24,.3],[.62,.24,.62],[.55,.24,.93],[.38,.24,1.2]].forEach(([R,r,y],i)=>{this.hv.add(at(tor(R,r,i%2?silverD:silver),0,y,0,Math.PI/2+.1*(i%2?1:-1)));this.hv.add(at(ball(R,silver,1,.5,1),0,y,0))});this.hv.add(at(tor(.8,.07,brass),0,.46,0,Math.PI/2));this.hv.add(at(ball(.4,silver,1,.6,1),0,1.36,0));for(let i=0;i<5;i++){const a=(i-2)*.5;this.hv.add(at(ball(.09,pearl),Math.sin(a)*.82,.46,Math.cos(a)*.82))}
    this.mkArm(T,.68,1.34,.145,glove,glove,brass);this.root.scale.setScalar(.92);this.reset()}
}
