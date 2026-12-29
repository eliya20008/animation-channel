import * as THREE from 'three';
import {V,mat,box,ball,Character,clamp,lerp} from '../../src/rig.js';
const at=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
const sh=m=>{m.castShadow=m.receiveShadow=true;return m};
const cap=(r,l,m)=>sh(new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,16),m));
const lathe=(p,m,n=36)=>sh(new THREE.Mesh(new THREE.LatheGeometry(p.map(([x,y])=>new THREE.Vector2(x,y)),n),m));
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const FACE=()=>({open:1,browY:0,browA:0,smile:.4,mouth:0,gx:0,gy:0,blush:.3,small:0,happy:0});
function facePatch(o,r,ph,th0,th1){o.fc=document.createElement('canvas');o.fc.width=640;o.fc.height=512;o.fx=o.fc.getContext('2d');o.ft=new THREE.CanvasTexture(o.fc);o.ft.colorSpace=THREE.SRGBColorSpace;o.ft.anisotropy=8;
  const m=new THREE.Mesh(new THREE.SphereGeometry(r*1.008,40,30,Math.PI/2-ph,ph*2,th0,th1-th0),new THREE.MeshStandardMaterial({map:o.ft,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;return m}
// own face style: tall bean eyes, coloured ring, thick lids
function drawFace(o){const c=o.fx,f=o.face,st=o.st;c.clearRect(0,0,640,512);c.lineCap=c.lineJoin='round';
  if(st.mask){const g=c.createRadialGradient(320,270,150,320,270,300);g.addColorStop(0,st.mask);g.addColorStop(.82,st.mask);g.addColorStop(1,'rgba(255,244,214,0)');c.fillStyle=g;c.save();c.translate(320,270);c.scale(1,.8);c.translate(-320,-270);c.beginPath();c.arc(320,270,300,0,7);c.fill();c.restore()}
  for(const s of[-1,1]){const x=320+s*(st.sp||112),y=226,w=st.ew||52,h=(st.eh||70)*Math.max(.03,f.open);
    if(f.blush>0){const bx=320+s*200,g=c.createRadialGradient(bx,330,4,bx,330,58);g.addColorStop(0,`rgba(${st.bl||'235,80,60'},${f.blush})`);g.addColorStop(1,`rgba(${st.bl||'235,80,60'},0)`);c.fillStyle=g;c.fillRect(bx-60,270,120,120)}
    if(f.open<.13){c.strokeStyle=st.ink;c.lineWidth=14;c.beginPath();c.moveTo(x-w*.95,y+6);c.quadraticCurveTo(x,y+(f.happy?-30:34),x+w*.95,y+6);c.stroke()}
    else{c.save();c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle='#fffefa';c.fill();c.clip();const ix=x+f.gx*22,iy=y+f.gy*26,k=1-.45*f.small;
      c.fillStyle=st.eye;c.beginPath();c.ellipse(ix,iy,37*k,44*k,0,0,7);c.fill();c.fillStyle='#17100f';c.beginPath();c.ellipse(ix,iy,24*k,30*k,0,0,7);c.fill();
      c.fillStyle='#fff';c.beginPath();c.ellipse(ix+13*k,iy-18*k,11*k,13*k,0,0,7);c.fill();c.beginPath();c.arc(ix-12*k,iy+16*k,5*k,0,7);c.fill();
      if(st.lid){c.fillStyle=st.lid;c.fillRect(x-w,y-h,w*2,h*.36)}c.restore();
      c.strokeStyle=st.ink;c.lineWidth=11;c.beginPath();c.ellipse(x,y,w,h,0,Math.PI*1.04,Math.PI*1.96);c.stroke();
      if(st.lash)for(const q of[.25,.6]){const a=-Math.PI/2+s*(1.15-q*.55);c.lineWidth=8;c.beginPath();c.moveTo(x+Math.cos(a)*w,y+Math.sin(a)*h);c.lineTo(x+Math.cos(a)*(w+17),y+Math.sin(a)*(h+15));c.stroke()}}
    const by=122-f.browY*30;c.strokeStyle=st.brow;c.lineWidth=st.bw||17;c.beginPath();c.moveTo(x-s*42,by-f.browA*28);c.quadraticCurveTo(x,by-13,x+s*46,by+f.browA*18+3);c.stroke()}
  if(st.freck){c.fillStyle='rgba(60,25,12,.4)';for(const s of[-1,1])for(const[a,b]of[[150,318],[176,306],[172,334]]){c.beginPath();c.arc(320+s*a,b,5.5,0,7);c.fill()}}
  const mx=320,my=(st.my||384),w=(st.mw||58)+f.smile*20-f.mouth*10,sm=f.smile*32,o_=f.mouth;
  if(o_>.07){c.beginPath();c.moveTo(mx-w,my-sm*.5);c.quadraticCurveTo(mx,my-sm*.1-o_*10,mx+w,my-sm*.5);c.bezierCurveTo(mx+w*.8,my+o_*84+sm*.4,mx-w*.8,my+o_*84+sm*.4,mx-w,my-sm*.5);c.closePath();c.fillStyle='#4e1520';c.fill();c.strokeStyle=st.ink;c.lineWidth=10;c.stroke();c.save();c.clip();c.fillStyle='#e8737a';c.beginPath();c.ellipse(mx,my+o_*66+14,w*.6,24,0,0,7);c.fill();c.fillStyle='#fff';if(st.teeth!==0)c.fillRect(mx-w*.55,my-sm*.5-10,w*1.1,20+o_*6);c.restore()}
  else{c.strokeStyle=st.ink;c.lineWidth=12;c.beginPath();c.moveTo(mx-w,my-sm*.5);c.quadraticCurveTo(mx,my+sm*.9,mx+w,my-sm*.5);c.stroke()}
  o.ft.needsUpdate=true}
class Base{
  arm(n,rx,rz,el){Character.prototype.arm.call(this,n,rx,rz,el)}
  reach(...a){Character.prototype.reach.apply(this,a)}
  hand(n){this.root.updateWorldMatrix(true,true);return this.arms[n].l.localToWorld(V(0,-.8,.04))}
  life(t){const o=this.o;this.torso.rotation.x+=Math.sin(t*1.8+o)*.014;this.torso.scale.y=1+Math.sin(t*1.8+o)*.008;const b=(t*.29+o*.37)%1;if(b<.04&&this.face.open>.2)this.face.open*=Math.abs(b/.04*2-1);drawFace(this)}
  mkArm(T,sx,sy,r,up,hand,cuff){this.arms={};for(const[n,s]of[['R',-1],['L',1]]){const a=new THREE.Group();a.position.set(s*sx,sy,0);T.add(a);a.add(at(cap(r,.62,up),0,-.34,0));const e=new THREE.Group();e.position.y=-.72;a.add(e);e.add(at(cap(r*.92,.42,up),0,-.24,0));
    e.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(r*1.12,r*1.12,.12,20),cuff)),0,-.52,0));e.add(at(ball(r*1.12,hand,1,1.1,.85),0,-.74,0));e.add(at(ball(r*.5,hand,.9,1.5,.9),-s*r*.95,-.68,.08,0,0,-s*.5));this.arms[n]={u:a,l:e,s}}}
}
export class Folk extends Base{
  constructor(p){super();this.p=p;this.o=p.seed||0;this.HY=1.5;const skin=mat(p.skin,{roughness:.62}),top=p.stripe?mat(0xffffff,{roughness:.9,map:tex(64,256,c=>{c.fillStyle='#fff6e2';c.fillRect(0,0,64,256);c.fillStyle=p.stripe;for(let i=0;i<7;i++)c.fillRect(0,i*37+6,64,14)})}):mat(p.top,{roughness:.85}),low=mat(p.low,{roughness:.88}),shoe=mat(p.shoe||0x3a2a26,{roughness:.6}),hair=mat(p.hair,{roughness:.8}),b=p.belly||0;
    this.root=new THREE.Group();this.hips=new THREE.Group();this.root.add(this.hips);const T=this.torso=new THREE.Group();this.hips.add(T);
    T.add(lathe([[0,-.1],[.62+b,-.08],[.68+b*1.35,.3],[.62+b,.8],[.5+b*.4,1.3],[.3,1.55],[0,1.58]],top));
    if(p.kind==='posy'){T.add(lathe([[0,-.16],[.68,-.14],[.74,.25],[.7,.62],[.665,.66],[.66,.6]],low));T.add(at(box(.72,.55,.12,low,.05),0,.86,.55,-.12));T.add(at(box(.36,.24,.06,mat(0xffd25a),.04),0,.84,.635,-.12));
      for(const s of[-1,1]){T.add(at(box(.14,.62,.08,low,.03),s*.3,1.27,.4,-.5));T.add(at(box(.14,.75,.08,low,.03),s*.3,1.15,-.42,.35));T.add(at(ball(.07,mat(0xffd25a,{metalness:.4,roughness:.4}),1,1,.5),s*.28,1.05,.56))}
      const bag=mat(0x6d4a8f,{roughness:.8});T.add(at(box(.3,.62,.7,bag,.1),.86,-.02,.05));T.add(at(box(.34,.34,.74,mat(0x8a63b0,{roughness:.8}),.1),.87,.16,.05))
    }else if(p.kind==='mayor'){T.add(at(box(.5,1.25,.1,mat(0xf6e8c8),.05),0,.62,.68+b*.62,-.12));const g=mat(0xf2bb3a,{metalness:.4,roughness:.35});for(let i=0;i<13;i++){const a=-1.15+i/12*2.3;T.add(at(ball(.085,g),Math.sin(a)*.62,1.42-Math.cos(a)*.62,.52+b*.5+Math.cos(a)*.14))}T.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.08,28),g)),0,.72,.86+b*.62,1.45))}
    else if(p.apron)T.add(at(box(.8,.95,.08,mat(p.apron,{roughness:.9}),.05),0,.42,.66+b*1.1));
    if(p.skirt)T.add(lathe([[.6+b,.15],[.98+b,-.72],[.94+b,-.74],[.56+b,.1]],low));
    const nk=this.neck=new THREE.Group();nk.position.y=1.5;T.add(nk);const H=this.head=new THREE.Group();H.position.y=.86;nk.add(H);
    const hd=ball(.95,skin,1.05,.94,.98);H.add(hd);this.st={eye:p.eye||'#6b3f22',ink:'#24130f',brow:p.brow||'#2a1812',lash:p.lash,freck:p.freck,bw:p.kind==='mayor'?26:17,my:p.kind==='mayor'?404:384,mw:p.kind==='mayor'?48:58};
    const fp=facePatch(this,.95,.95,.85,2.35);fp.scale.set(1.05,.94,.98);H.add(fp);
    H.add(at(ball(p.kind==='mayor'?.2:.12,mat(p.nose||p.skin,{roughness:.55}),1.1,.9,.9),0,-.1,.95));for(const s of[-1,1])H.add(at(ball(.2,skin,.6,1,.8),s*.98,-.06,-.02));
    const hs=p.style,cp=(y,rx,k,m=hair)=>{const c=sh(new THREE.Mesh(new THREE.SphereGeometry(1.0,40,20,0,Math.PI*2,0,Math.PI*k),m));c.scale.set(1.07,.98,1.03);at(c,0,y,-.05,rx);H.add(c);H.add(at(ball(.93,m,1.06,.9,.9),0,-.06,-.17))};
    if(hs==='puffs'){cp(.03,-.42,.45);const G=new THREE.IcosahedronGeometry(1,2);let k=0;const curl=(x,y,z,r)=>{const m=sh(new THREE.Mesh(G,hair));m.scale.setScalar(r);m.position.set(x,y,z);H.add(m)};this.puff=[];
      for(const s of[-1,1]){const g=new THREE.Group();at(g,s*.92,.72,-.18);H.add(g);this.puff.push(g);g.add(ball(.47,hair));for(let i=0;i<46;i++){const u=1-2*(i+.5)/46,a=i*2.4,r=Math.sqrt(1-u*u);const m=sh(new THREE.Mesh(G,hair));m.scale.setScalar(.15+.03*Math.sin(i*7));m.position.set(Math.cos(a)*r*.47,u*.47,Math.sin(a)*r*.47);g.add(m)}g.add(at(sh(new THREE.Mesh(new THREE.TorusGeometry(.26,.085,10,24),mat(0xff8f6b))),-s*.33,-.28,.06,0,s*.9,0))}
      for(let i=0;i<13;i++){const a=-1.15+i/12*2.3;curl(Math.sin(a)*.86,.62+Math.cos(a)*.12,Math.cos(a)*.72-.02,.155+.02*Math.sin(i*5))}
      const bd=sh(new THREE.Mesh(new THREE.TorusGeometry(.97,.1,12,50,Math.PI*1.1),mat(0xb99be8,{roughness:.8})));at(bd,0,.12,-.12,-.2,0,-.05*Math.PI);H.add(bd)}
    else if(hs==='bun'){cp(.04,-.4,.46);H.add(at(ball(.42,hair),0,1.05,-.25));H.add(at(ball(.3,hair,1.4,.7,.6),-.35,.72,.55,0,0,.4));H.add(at(ball(.3,hair,1.4,.7,.6),.35,.72,.55,0,0,-.4))}
    else if(hs==='bowl'){cp(.08,-.22,.47);for(let i=0;i<9;i++){const a=-1+i/8*2;H.add(at(ball(.17,hair,.9,1.4,.6),Math.sin(a)*.9,.5,Math.cos(a)*.86,-.2,a))}}
    else if(hs==='bald'){for(const s of[-1,1])for(let i=0;i<4;i++)H.add(at(ball(.23,hair),s*(.93-i*.1),.12+(i%2)*.14,-.15-i*.22))}
    else if(hs==='curls'){cp(.03,-.35,.46);for(let i=0;i<34;i++){const u=.98-i/34*1.0,a=i*2.4,r=Math.sqrt(1-u*u);const z=Math.sin(a)*r;if(z>.45&&u<.55)continue;H.add(at(ball(.27,hair),Math.cos(a)*r*1.0,u*.98+.05,z*.98-.06))}}
    if(p.kind==='mayor'){const g=mat(0xf4b92f,{metalness:.35,roughness:.4,emissive:0x5a3200,emissiveIntensity:.5}),pl=mat(0x4c1f52,{roughness:.8});H.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(1.0,1.06,.34,40),pl)),0,.68,-.08,-.12));H.add(at(sh(new THREE.Mesh(new THREE.TorusGeometry(1.03,.07,10,44),g)),0,.6,-.06,Math.PI/2-.12));
      const d=new THREE.Group();at(d,0,.84,.05,-.1);H.add(d);const hs2=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.12,40,1,false,-Math.PI/2,Math.PI),g);d.add(at(sh(hs2),0,0,0,-Math.PI/2,0,0));for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI;d.add(at(box(.15,i%2?.42:.62,.1,g,.04),Math.cos(a)*1.02,Math.sin(a)*1.02,0,0,0,a-Math.PI/2))}
      const w=mat(0xf4f0ea,{roughness:.9});for(const s of[-1,1]){H.add(at(ball(.27,w,1.7,.75,.7),s*.34,-.33,.88,0,s*.45,-s*.28));H.add(at(ball(.17,w,1.5,.75,.8),s*.74,-.37,.66,0,s*.7,s*.35))}}
    if(p.hat){H.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(.62,.95,.5,30),mat(p.hat,{roughness:.9}))),0,.88,-.08,-.15));H.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(1.32,1.36,.08,36),mat(p.hat,{roughness:.9}))),0,.66,-.05,-.15))}
    this.mkArm(T,.6+b*.55,1.26,.185,p.kind==='posy'?mat(0xfff0d2,{roughness:.9}):top,skin,p.kind==='posy'?mat(0xff8f6b,{roughness:.9}):low);
    this.legs={};for(const[n,s]of[['R',-1],['L',1]]){const l=new THREE.Group();l.position.set(s*(.3+b*.3),0,0);this.hips.add(l);l.add(at(cap(.25,.5,p.kind==='posy'||!p.skirt?low:skin),0,-.32,0));const k=new THREE.Group();k.position.y=-.68;l.add(k);k.add(at(cap(.21,.4,p.skirt?skin:low),0,-.28,0));k.add(at(cap(.235,.18,shoe),0,-.55,0));k.add(at(ball(.27,shoe,1,.62,1.5),0,-.67,.13));this.legs[n]={u:l,l:k,s}}
    this.root.scale.setScalar(p.scale||1);this.reset()}
  reset(){this.hips.position.set(0,this.HY,0);this.hips.rotation.set(0,0,0);this.torso.rotation.set(0,0,0);this.neck.rotation.set(0,0,0);for(const n of'RL'){this.arm(n,.05,.16,.2);this.legs[n].u.rotation.set(0,0,0);this.legs[n].l.rotation.set(0,0,0)}this.face=Object.assign(this.face||{},FACE())}
  walk(ph,amp=1){for(const[n,o]of[['R',0],['L',Math.PI]]){const s=Math.sin(ph+o);this.legs[n].u.rotation.x=-s*.8*amp;this.legs[n].l.rotation.x=Math.max(0,Math.cos(ph+o))*1.2*amp+.08*amp;this.arm(n,Math.sin(ph+o)*.75*amp,.16,.5*amp)}this.hips.position.y=this.HY+(Math.abs(Math.cos(ph))*.14-.04)*amp}
}
export class Dob extends Base{
  constructor(){super();this.o=3.1;this.HY=.55;const R=1.4,cols=[0x86d3b2,0x7ccbaa,0x93dcbd,0x76c4a4].map(c=>new THREE.Color(c)),fur=mat(0x7fcdae,{roughness:1}),paw=mat(0xf7e3b4,{roughness:.8}),dk=mat(0x4f9f86,{roughness:1});
    this.root=new THREE.Group();this.hips=new THREE.Group();this.root.add(this.hips);const T=this.torso=new THREE.Group();this.hips.add(T);const B=new THREE.Group();B.position.y=1.2;B.scale.set(1.06,.97,.98);T.add(B);B.add(ball(R,fur));
    const g=new THREE.ConeGeometry(.062,.36,6);g.translate(0,.11,0);const N=4200,im=new THREE.InstancedMesh(g,mat(0xffffff,{roughness:1}),N),d=new THREE.Object3D(),up=V(0,1,0);let c=0;
    for(let i=0;i<N;i++){const u=1-2*(i+.5)/N,a=i*2.39996,r=Math.sqrt(1-u*u),n=V(Math.cos(a)*r,u,Math.sin(a)*r);const fx=n.x/.80,fy=(n.y-.02)/.62;if(n.z>0&&fx*fx+fy*fy<1)continue;d.position.copy(n).multiplyScalar(R-.02);const q=n.clone().add(V(Math.sin(i)*.3,-1.15,Math.cos(i*3)*.25)).normalize();d.quaternion.setFromUnitVectors(up,q);d.scale.setScalar(.8+.5*Math.abs(Math.sin(i*1.7)));d.updateMatrix();im.setMatrixAt(c,d.matrix);im.setColorAt(c,cols[i%4]);c++}im.count=c;im.castShadow=im.receiveShadow=true;B.add(im);
    this.st={eye:'#d8792a',ink:'#2b3a35',brow:'#3f8a72',mask:'rgba(255,240,208,1)',bl:'255,120,90',sp:100,ew:56,eh:72,mw:46,my:366,teeth:1,lid:'#8fd8b8',bw:22};
    B.add(facePatch(this,R*1.01,.98,.84,2.36));B.add(at(ball(.2,mat(0xe8806a,{roughness:.45}),1.3,.85,.8),0,-.06,R+.03));
    this.ears=[];for(const s of[-1,1]){const e=new THREE.Group();at(e,s*1.2,2.12,.35);T.add(e);e.add(at(ball(.34,fur,.75,2.1,.55),s*.42,-.46,0,0,0,s*.62));e.add(at(ball(.22,mat(0xf5b9a0,{roughness:.9}),.7,2.1,.4),s*.45,-.46,.14,0,0,s*.62));this.ears.push(e)}
    const nk=this.neck=new THREE.Group();nk.position.set(0,2.2,-.05);T.add(nk);const a=mat(0x2f4a8a,{roughness:.9}),b=mat(0xf3b83f,{roughness:.9});nk.add(at(sh(new THREE.Mesh(new THREE.TorusGeometry(.86,.2,14,40),b)),0,.12,0,Math.PI/2));this.cap=[];let p=new THREE.Group();p.position.y=.15;nk.add(p);
    [[.86,.68,.42],[.68,.5,.42],[.5,.34,.42],[.34,.2,.42],[.2,.1,.36]].forEach(([r0,r1,h],i)=>{this.cap.push(p);p.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h*1.12,28),i%2?b:a)),0,h/2,0));const n=new THREE.Group();n.position.y=h;p.add(n);p=n});p.add(ball(.24,mat(0xfff3dd,{roughness:1})));
    this.mkArm(T,1.22,1.2,.24,fur,paw,dk);for(const s of[-1,1])T.add(at(ball(.42,paw,1,.62,1.35),s*.62,-.32,.62,0,s*.2));
    this.reset()}
  reset(){this.hips.position.set(0,this.HY,0);this.hips.rotation.set(0,0,0);this.torso.rotation.set(0,0,0);this.torso.scale.set(1,1,1);this.neck.rotation.set(0,0,0);for(const n of'RL')this.arm(n,.05,.25,.2);this.face=Object.assign(this.face||{},FACE())}
  life(t,k=1){super.life(t);this.cap.forEach((g,i)=>{g.rotation.z=-(i?.42:.12)+Math.sin(t*2.2*k-i*.7)*.06*k;g.rotation.x=.04});this.ears.forEach((e,i)=>e.rotation.z=Math.sin(t*2.4*k+i)*.06*k)}
}
export const CAST={posy:{kind:'posy',skin:0xa9683f,nose:0x9c5c36,stripe:'#5fb0a6',low:0xff6f52,shoe:0x5b3a7a,hair:0x35201a,style:'puffs',eye:'#7a4522',lash:1,freck:1,scale:.86,seed:.4},
 mayor:{kind:'mayor',skin:0xf0bd98,nose:0xe58f74,top:0x7c3a7e,low:0x3a2347,belly:.32,hair:0xeeeae4,brow:'#e8e2da',style:'bald',eye:'#4d6f8f',scale:1.02,seed:1.7},
 crowd:[{skin:0xe8b48a,top:0x3f8fb0,low:0x2f4560,hair:0x8a4a22,style:'bun',skirt:1,lash:1,apron:0xfff1d8,scale:.95,seed:2.2},{skin:0x7a4a30,top:0xe9a73c,low:0x6a3f2c,hair:0x201512,style:'curls',belly:.18,scale:.98,seed:3.3},{skin:0xf3c9a6,top:0x7fae52,low:0x4b3b2a,hair:0xd9d2c4,style:'bald',hat:0xd8b36a,brow:'#cfc6b8',scale:.92,seed:4.1},
  {skin:0xc98a5c,top:0xd9617b,low:0x5a3560,hair:0x2a1a1c,style:'bowl',scale:.68,seed:5.6},{skin:0xf0c09c,top:0xf2e3c4,low:0xb0483c,hair:0xd9772f,style:'curls',skirt:1,lash:1,freck:1,scale:.9,seed:6.4},{skin:0x9b623f,top:0x4a5fa8,low:0x2c2f45,hair:0x3a241c,style:'bowl',belly:.28,apron:0xf0d9a8,scale:1,seed:7.7}]};
